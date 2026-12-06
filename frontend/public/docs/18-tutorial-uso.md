# Tutorial de Uso — SIAA-SEDUC

**Guia prático para acessar cada painel e usar as sub-rotas dos módulos.**

> Este documento descreve como navegar no sistema pela perspectiva de cada perfil: Aluno, Responsável, Professor, Coordenação e Blog.

---

## 1. Acesso ao sistema

1. Abra a página inicial em `/` (raiz do site).
2. Você verá o portal com os cartões de acesso de cada perfil.
3. Clique no cartão correspondente ao seu perfil — cada um leva à área do módulo, que exige login.

Também é possível acessar diretamente pela URL de cada módulo (ex.: `/aluno`, `/professor`).

### Perfis disponíveis

| Perfil | Rota base | Login |
|---|---|---|
| Aluno | `/aluno` | `/aluno/login` |
| Responsável | `/responsavel` | `/responsavel/login` |
| Professor | `/professor` | `/professor/login` |
| Coordenação | `/coordenacao` | `/coordenacao/login` |
| Blog | `/blog` | `/blog/login` |

> **Sessão:** ao entrar, o sistema exibe um botão **Sair** no canto da tela com o tempo restante de sessão. Ao expirar, você é redirecionado automaticamente para a tela de login do módulo.

---

## 2. Módulo Aluno (`/aluno`)

Área do estudante. Após o login, a página inicial (`/aluno`) mostra o painel com nome, turma e atalhos.

| Sub-rotas | O que faz |
|---|---|
| `/aluno` | Painel inicial com visão geral e atalhos |
| `/aluno/atividades` | Lista de atividades e avaliações disponíveis |
| `/aluno/atividades/[atividadeId]` | Detalhes de uma atividade (enunciado, prazo, anexos) |
| `/aluno/atividades/envios` | Acompanhamento dos envios realizados |
| `/aluno/atividades/envios/[envioId]` | Detalhes de um envio específico (nota, correção, feedback) |
| `/aluno/boletim` | Notas e médias por disciplina/período |
| `/aluno/conteudos` | Conteúdos e materiais publicados pelos professores |
| `/aluno/cronograma` | Cronograma de aulas e eventos da turma |
| `/aluno/frequencia` | Frequência do aluno (presenças/faltas) |
| `/aluno/frequencia/registros` | Registros detalhados de frequência |
| `/aluno/horarios` | Grade de horários das aulas |
| `/aluno/solicitacoes` | Solicitações e responsáveis vinculados à conta |

### Fluxo típico

1. Login em `/aluno/login`.
2. Em **Atividades**, abra a atividade desejada e envie a resposta dentro do prazo.
3. Acompanhe a correção em **Meus envios**.
4. Consulte **Boletim** e **Frequência** para acompanhar o desempenho.

---

## 3. Módulo Responsável (`/responsavel`)

Área para pais/responsáveis acompanharem o desempenho do estudante.

| Sub-rotas | O que faz |
|---|---|
| `/responsavel` | Seleção do aluno vinculado à conta |
| `/responsavel/login` | Tela de login |
| `/responsavel/registrar` | Cadastro de novo responsável |
| `/responsavel/[alunoId]` | Painel do aluno selecionado |
| `/responsavel/[alunoId]/boletim` | Notas e médias do estudante |
| `/responsavel/[alunoId]/frequencia` | Frequência (presenças/faltas) |
| `/responsavel/[alunoId]/horario` | Grade de horários |
| `/responsavel/[alunoId]/calendario` | Calendário de eventos e prazos |
| `/responsavel/[alunoId]/comunicados` | Comunicados da escola |
| `/responsavel/[alunoId]/avaliacoes` | Avaliações do estudante |
| `/responsavel/[alunoId]/advertencias` | Advertências aplicadas |
| `/responsavel/[alunoId]/mensagem` | Caixa de mensagens |
| `/responsavel/[alunoId]/mensagem/professor` | Conversas com professores |
| `/responsavel/[alunoId]/mensagem/professor/[conversaId]` | Conversa específica com professor |
| `/responsavel/[alunoId]/mensagem/professor/enviar` | Nova mensagem para professor |
| `/responsavel/[alunoId]/mensagem/coordenador` | Conversas com a coordenação |
| `/responsavel/[alunoId]/mensagem/coordenador/[conversaId]` | Conversa específica com coordenação |
| `/responsavel/[alunoId]/mensagem/coordenador/enviar` | Nova mensagem para coordenação |

### Fluxo típico

1. Login em `/responsavel/login` (ou cadastre-se em `/responsavel/registrar`).
2. Selecione o aluno na tela inicial.
3. Navegue entre **Boletim**, **Frequência** e **Avaliações** para acompanhar.
4. Use **Mensagens** para falar com professores ou com a coordenação.

---

## 4. Módulo Professor (`/professor`)

Área do docente para gestão pedagógica das turmas.

| Sub-rotas | O que faz |
|---|---|
| `/professor` | Painel inicial com seleção de turma |
| `/professor/login` | Tela de login |
| `/professor/turmas` | Lista de turmas do professor |
| `/professor/turmas/[turmaId]` | Detalhes da turma |
| `/professor/turmas/[turmaId]/alunos` | Lista de alunos da turma |
| `/professor/turmas/[turmaId]/alunos/[alunoId]` | Ficha do aluno (notas, frequência, detalhes) |
| `/professor/atividades` | Atividades criadas pelo professor |
| `/professor/atividades/novo` | Criar nova atividade |
| `/professor/atividades/[atividadeId]` | Detalhes/gerenciamento da atividade |
| `/professor/atividades/[atividadeId]/corrigir/[envioId]` | Corrigir envio de um aluno |
| `/professor/avaliacoes` | Avaliações do professor |
| `/professor/avaliacoes/novo` | Criar nova avaliação |
| `/professor/avaliacoes/[avaliacaoId]` | Detalhes da avaliação |
| `/professor/avaliacoes/[avaliacaoId]/editar` | Editar avaliação |
| `/professor/avaliacoes/[avaliacaoId]/corrigir` | Corrigir avaliações dos alunos |
| `/professor/notas` | Lançamento de notas |
| `/professor/notas/[turmaId]` | Notas de uma turma específica |
| `/professor/frequencia` | Registro de frequência |
| `/professor/frequencia/registros` | Registros de frequência já lançados |
| `/professor/frequencia/turma/[turmaId]` | Frequência de uma turma |
| `/professor/conteudos` | Conteúdos publicados |
| `/professor/conteudos/novo` | Publicar novo conteúdo |
| `/professor/horarios` | Grade de horários do professor |
| `/professor/calendario` | Calendário escolar |
| `/professor/calendario/novo` | Criar evento no calendário |
| `/professor/comunicados` | Comunicados publicados |
| `/professor/comunicados/novo` | Criar comunicado |
| `/professor/mensagem` | Caixa de mensagens |
| `/professor/mensagem/[conversaId]` | Conversa específica |
| `/professor/mensagem/responsavel/[conversaId]` | Conversa com responsável |

### Fluxo típico

1. Login em `/professor/login` e selecione a turma no painel.
2. **Atividades/novo** para criar uma atividade; depois **corrigir** os envios em `atividades/[id]`.
3. **Notas/[turmaId]** para lançar notas e **Frequencia** para registrar presença.
4. **Conteudos/novo** e **Comunicados/novo** para publicar materiais e avisos.
5. **Mensagem** para se comunicar com alunos e responsáveis.

---

## 5. Módulo Coordenação (`/coordenacao`)

Área administrativa da escola para gestão geral do sistema.

| Sub-rotas | O que faz |
|---|---|
| `/coordenacao` | Painel inicial com visão geral |
| `/coordenacao/login` | Tela de login |
| `/coordenacao/alunos` | Lista de alunos |
| `/coordenacao/alunos/novo` | Cadastrar aluno |
| `/coordenacao/alunos/[alunoId]` | Ficha do aluno |
| `/coordenacao/alunos/[alunoId]/editar` | Editar dados do aluno |
| `/coordenacao/professores` | Lista de professores |
| `/coordenacao/professores/novo` | Cadastrar professor |
| `/coordenacao/professores/[professorId]/editar` | Editar professor |
| `/coordenacao/disciplinas` | Gestão de disciplinas |
| `/coordenacao/horarios` | Gestão de horários |
| `/coordenacao/horarios/[turmaId]` | Horários de uma turma |
| `/coordenacao/horarios/[turmaId]/editar` | Editar horários da turma |
| `/coordenacao/notas` | Lançamento/gestão de notas |
| `/coordenacao/notas/[turmaId]` | Notas de uma turma |
| `/coordenacao/frequencias` | Gestão de frequências |
| `/coordenacao/frequencias/[turmaId]/registros/[registroId]` | Registro de frequência detalhado |
| `/coordenacao/avaliacoes` | Gestão de avaliações |
| `/coordenacao/avaliacoes/[avaliacaoId]` | Detalhes de avaliação |
| `/coordenacao/advertencias` | Lista de advertências |
| `/coordenacao/advertencias/novo` | Criar advertência |
| `/coordenacao/advertencias/[advertenciaId]` | Detalhes da advertência |
| `/coordenacao/advertencias/[advertenciaId]/editar` | Editar advertência |
| `/coordenacao/advertencias/[advertenciaId]/deletar` | Excluir advertência |
| `/coordenacao/calendario` | Calendário escolar |
| `/coordenacao/calendario/novo` | Criar evento |
| `/coordenacao/calendario/[eventoId]` | Detalhes do evento |
| `/coordenacao/calendario/[eventoId]/editar` | Editar evento |
| `/coordenacao/comunicados` | Comunicados oficiais |
| `/coordenacao/comunicados/novo` | Criar comunicado |
| `/coordenacao/comunicados/[comunicadoId]` | Detalhes do comunicado |
| `/coordenacao/comunicados/[comunicadoId]/editar` | Editar comunicado |
| `/coordenacao/solicitacoes` | Solicitações dos alunos/responsáveis |
| `/coordenacao/mensagem` | Caixa de mensagens |
| `/coordenacao/mensagem/[conversaId]` | Conversa específica |
| `/coordenacao/mensagem/enviar` | Nova mensagem |
| `/coordenacao/mensagem/responsavel/[conversaId]` | Conversa com responsável |

> **Importação em massa:** a página inicial da coordenação inclui a ferramenta de importação de planilhas (`ImportarPlanilha`), usada para cadastrar alunos/turmas em lote.

### Fluxo típico

1. Login em `/coordenacao/login`.
2. Cadastre **Alunos** e **Professores**, organize **Disciplinas** e **Horários**.
3. Monitore **Notas**, **Frequencias** e **Avaliações** por turma.
4. Emita **Advertências**, publique **Comunicados** e gerencie o **Calendário**.
5. Atenda **Solicitações** e converse pela **Mensagem**.

---

## 6. Blog (`/blog`)

Área de publicações da comunidade escolar.

| Sub-rotas | O que faz |
|---|---|
| `/blog` | Lista de publicações |
| `/blog/login` | Login de autor |
| `/blog/novo` | Escrever nova publicação |
| `/blog/post/[postId]` | Ler uma publicação |
| `/blog/post/[postId]/editar` | Editar publicação |
| `/blog/[user]` | Publicações de um autor |
| `/blog/[user]/editar` | Editar perfil do autor |

### Fluxo típico

1. Acesse `/blog` para ler as publicações (público).
2. Autores fazem login em `/blog/login` e publicam em `/blog/novo`.
3. Edite publicações em `post/[postId]/editar` e o perfil em `[user]/editar`.

---

## 7. Páginas de apoio

| Rota | Descrição |
|---|---|
| `/` | Portal inicial com os cartões de acesso |
| `/documentacao` | Esta documentação (visão técnica do projeto) |
| `/corrigir` | Painel de correção de dados (disciplina, turmas, alunos) — uso interno da coordenação |
| `/admin` | Administração do sistema (usuários, escolas, módulos) |

---

## 8. Dicas gerais

- **Rotas dinâmicas** entre colchetes (ex.: `[alunoId]`, `[turmaId]`) são preenchidas automaticamente pelos links do sistema — você não precisa digitá-las.
- Se uma página exigir login, você será levado à tela de login do módulo correspondente.
- Em telas de lista, use os botões **Novo/Criar** para adicionar registros e clique no item para abrir os detalhes.
- O botão **Sair** (canto da tela) encerra a sessão; o tempo restante aparece ao confirmar a saída.
