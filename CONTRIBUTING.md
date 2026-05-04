# Contribuindo com o WorkTab

Ficamos felizes com o seu interesse em contribuir! O **WorkTab** é um projeto de código aberto e qualquer pessoa pode ajudar a melhorá-lo.

## Como Contribuir

1. **Issues**: Se você encontrou um bug ou tem uma ideia de nova funcionalidade, por favor, abra uma _Issue_ descrevendo claramente o problema ou a proposta. Adicione passos para reproduzir, se for um bug.
2. **Pull Requests (PRs)**: Para enviar alterações, faça um fork do projeto, crie uma branch com a sua melhoria e abra um PR para a branch principal (`main` ou `master`).

## Padrão de Commits

Pedimos que você utilize mensagens de commit claras e descritivas, de preferência em inglês e seguindo o padrão [Conventional Commits](https://www.conventionalcommits.org/). Exemplos:
- `feat: adiciona atalho de teclado para salvar projeto`
- `fix: corrige problema ao deletar categoria principal`
- `docs: atualiza instruções de instalação no README`
- `style: melhora contraste do botão de excluir`

## Diretrizes do Projeto

- **Privacidade Local**: O pilar central do WorkTab é ser offline e não coletar dados. Nenhuma alteração que adicione telemetria, rastreamento ou chamadas a servidores externos será aceita.
- **Simplicidade**: A extensão usa HTML, CSS e JavaScript puros (Vanilla). Queremos manter o projeto simples e leve, sem a introdução de frameworks pesados ou ferramentas de build (como NPM/Webpack) que adicionem complexidade desnecessária.
- **Design**: Tente manter a identidade visual (design escuro, moderno, em painel lateral). Teste suas alterações de interface para garantir que continuem compactas e responsivas.
