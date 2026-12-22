# Firebase: criar o projeto (Fase 3)

Feito uma vez, por quem administra o jogo, com a conta Google **pessoal**. Leva uns 10 minutos e não
pede cartão. Os nomes dos menus podem mudar um pouco no console.

## 1. Projeto

1. Abra <https://console.firebase.google.com> e confira, no canto superior direito, se a conta é a pessoal.
2. **Criar projeto**, nome `guerra-dos-melhores`. Pode desligar o Google Analytics: o jogo não usa.
3. Fique no plano **Spark** (gratuito). Não aceite o upgrade para o Blaze.

## 2. Banco de dados

1. Menu **Realtime Database** (não é o Firestore) → **Criar banco de dados**.
2. Local: **Estados Unidos (us-central1)**. Não dá para mudar depois.
3. Regras: **modo bloqueado**. Ninguém lê nem grava até publicarmos as regras do jogo.

## 3. Login anônimo

**Authentication** → **Vamos começar** → **Método de login** → **Anônimo** → ativar e salvar.
Os jogadores não veem login nenhum: isso só dá uma identidade a cada celular.

## 4. App web

1. **Configurações do projeto** (engrenagem) → **Seus apps** → ícone **Web** (`</>`).
2. Apelido `guerra`. Não marque o Firebase Hosting: o jogo fica no GitHub Pages.
3. Copie o bloco `firebaseConfig` e mande no chat. Ele precisa ter a linha `databaseURL`; se não tiver,
   copie o endereço que aparece no topo da página do Realtime Database.

Essa configuração **não é segredo**: vai dentro do app e fica visível a todos. Quem protege os dados são
as regras do banco. Já uma chave de **conta de serviço** (arquivo JSON com `private_key`) é segredo: o
jogo não precisa dela, não gere nem envie.

## 5. Restringir a chave (recomendado)

Impede que outros sites usem a chave do projeto.

1. Abra <https://console.cloud.google.com/apis/credentials> e escolha o projeto.
2. Clique na chave **Browser key** → **Restrições de aplicativo** → **Sites**.
3. Adicione `https://mariocesarcf.github.io/*` e `http://localhost:5173/*`, e salve.

Para testar pelo celular na rede local (`http://192.168...`), adicione também esse endereço.

## 6. Publicar as regras

1. **Realtime Database** → aba **Regras**.
2. Apague o conteúdo, cole o do arquivo `database.rules.json` e clique em **Publicar**.

Sempre que esse arquivo mudar, é preciso publicar de novo.
