CLAUDE_DIR ?= $(HOME)/.claude
REPO       ?= git@github.com:bhcosta90/claude.git
BRANCH     ?= main

# Skills de terceiros: a fonte da verdade é o skills.lock.json, com nome e origem
# das skills do lock que o `npx skills` mantém em ~/.agents/.skill-lock.json.
# Instalou ou removeu uma skill com `npx skills`? Rode `make skills-sync`.
# Skills próprias ficam em skills/ e precisam ser liberadas no .gitignore.
AGENTS_LOCK := $(HOME)/.agents/.skill-lock.json
REPO_LOCK   := $(CLAUDE_DIR)/skills.lock.json
SKILLS_JS   := node $(CLAUDE_DIR)/scripts/skills.mjs
SKILLS_CLI  := npx -y skills

# Argumentos soltos (sem SKILL=, SRC= ou MSG=):
#   make skill-add development/senior-qa          (origem padrão)
#   make skill-add obra/superpowers brainstorming (origem informada)
#   make skill-remove senior-qa
#   make save "feat(skills): add x"               (aspas opcionais)
POSITIONAL_TARGETS := skill-add skill-remove save
ifneq ($(filter $(firstword $(MAKECMDGOALS)),$(POSITIONAL_TARGETS)),)
  ARGS := $(wordlist 2,$(words $(MAKECMDGOALS)),$(MAKECMDGOALS))
  ifeq ($(firstword $(MAKECMDGOALS)),save)
    ifneq ($(ARGS),)
      MSG := $(ARGS)
    endif
  else ifeq ($(words $(ARGS)),2)
    SRC   := $(word 1,$(ARGS))
    SKILL := $(word 2,$(ARGS))
  else ifeq ($(words $(ARGS)),1)
    SKILL := $(ARGS)
  endif
  # Impede o make de tratar os argumentos como alvos
  %:
	@:
endif

# Origem padrão do `make skill-add` (a mesma do `npx claude-code-templates`)
SRC ?= davila7/claude-code-templates
# Aceita "categoria/nome" (formato do claude-code-templates) ou só "nome"
SKILL_NAME = $(notdir $(SKILL))

.DEFAULT_GOAL := help
.PHONY: help install link-repo rtk skill-add skill-remove skills-install update skills-update skills-sync skills-check status save

help: ## Lista os comandos disponíveis
	@grep -E '^[a-zA-Z_-]+:.*## ' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*## "} {printf "  make %-15s %s\n", $$1, $$2}'

install: link-repo skills-install rtk ## Primeira instalação: liga o ~/.claude ao repo, instala as skills externas e configura o rtk

link-repo: ## Transforma o ~/.claude em clone do repo sem sobrescrever arquivos locais
	@if [ -d "$(CLAUDE_DIR)/.git" ]; then \
		echo "$(CLAUDE_DIR) já é um repositório git."; \
	else \
		mkdir -p "$(CLAUDE_DIR)" && cd "$(CLAUDE_DIR)" && \
		git init -q -b $(BRANCH) && \
		git remote add origin $(REPO) && \
		git fetch -q origin && \
		git reset -q origin/$(BRANCH) && \
		git branch -q --set-upstream-to=origin/$(BRANCH) && \
		git ls-files --deleted -z | xargs -0 -r git checkout -- && \
		echo "$(CLAUDE_DIR) ligado a $(REPO) ($(BRANCH))."; \
		git -C "$(CLAUDE_DIR)" status --short; \
	fi

rtk: ## Configura o rtk (hook de Bash/Read, RTK.md e @RTK.md no CLAUDE.md), se estiver instalado
	@if command -v rtk >/dev/null 2>&1; then \
		rtk init -g --auto-patch; \
	else \
		echo "rtk não encontrado: instale o rtk e rode make rtk."; \
	fi

skill-add: ## Instala uma skill externa e sincroniza (make skill-add [dono/repo] <categoria/nome>)
	@test -n "$(SKILL)" || { echo 'Uso: make skill-add [dono/repo] <categoria/nome ou nome>'; exit 1; }
	$(SKILLS_CLI) add $(SRC) --skill $(SKILL_NAME) -g -a claude-code -y < /dev/null
	@$(MAKE) -s skills-sync

skill-remove: ## Remove uma skill externa e sincroniza (make skill-remove <nome>)
	@test -n "$(SKILL)" || { echo 'Uso: make skill-remove <nome>'; exit 1; }
	$(SKILLS_CLI) remove $(SKILL_NAME) -g -y < /dev/null
	@$(MAKE) -s skills-sync

skills-install: ## Instala as skills externas registradas no skills.lock.json
	@$(SKILLS_JS) | while read -r source skill; do \
		echo "==> $$skill ($$source)"; \
		$(SKILLS_CLI) add $$source --skill $$skill -g -a claude-code -y < /dev/null || exit 1; \
	done

update: ## Atualiza o repo (git pull) e as skills externas
	git -C "$(CLAUDE_DIR)" pull --ff-only origin $(BRANCH)
	$(MAKE) skills-install
	$(MAKE) skills-update

skills-update: ## Atualiza só as skills externas
	$(SKILLS_CLI) update -g -y

skills-sync: ## Registra as skills externas instaladas e faz commit + push direto na main
	@test "$$(git -C "$(CLAUDE_DIR)" branch --show-current)" = "$(BRANCH)" || { \
		echo "Mude para a $(BRANCH) antes: git -C $(CLAUDE_DIR) checkout $(BRANCH)"; exit 1; }
	@test -f "$(AGENTS_LOCK)" || { echo "Não encontrei $(AGENTS_LOCK)."; exit 1; }
	git -C "$(CLAUDE_DIR)" pull -q --ff-only origin $(BRANCH)
	$(SKILLS_JS) snapshot > "$(REPO_LOCK)"
	git -C "$(CLAUDE_DIR)" add skills.lock.json
	@if git -C "$(CLAUDE_DIR)" diff --cached --quiet; then \
		echo "Nenhuma skill nova ou removida."; \
	else \
		git -C "$(CLAUDE_DIR)" commit -q -m "chore(skills): sync external skills" && \
		git -C "$(CLAUDE_DIR)" push -q origin $(BRANCH) && \
		echo "Skills externas sincronizadas e enviadas para a $(BRANCH)."; \
	fi

skills-check: ## Avisa se há skills externas instaladas e ainda não sincronizadas
	@if [ -f "$(AGENTS_LOCK)" ] && ! $(SKILLS_JS) snapshot | cmp -s - "$(REPO_LOCK)"; then \
		echo "Atenção: há skills externas não sincronizadas. Rode: make skills-sync"; \
	fi

status: skills-check ## Mostra alterações locais ainda não enviadas ao repo
	@git -C "$(CLAUDE_DIR)" status --short --branch

save: export COMMIT_MSG = $(MSG)
save: skills-check ## Commita e envia tudo que mudou (make save "mensagem")
	@test -n "$$COMMIT_MSG" || { echo 'Uso: make save "mensagem do commit"'; exit 1; }
	git -C "$(CLAUDE_DIR)" add -A
	git -C "$(CLAUDE_DIR)" commit -m "$$COMMIT_MSG"
	git -C "$(CLAUDE_DIR)" push origin $(BRANCH)
