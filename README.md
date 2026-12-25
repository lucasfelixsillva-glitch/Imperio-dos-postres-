# Imperio de Postres | LATAM — versão 10

Pacote da página de vendas final, preparado para GitHub e Vercel.
A página é estática: HTML, CSS, JavaScript e imagens WebP. Não precisa de Node.js, npm, dependências ou variáveis de ambiente.

## 1. GitHub

1. Extraia este ZIP no computador.
2. Crie um repositório no GitHub (privado é recomendado).
3. Envie **o conteúdo extraído**, incluindo a pasta `public/`, o arquivo `vercel.json` e este README, para a raiz do repositório. Não envie apenas o ZIP.
4. Faça o commit na branch principal (main).

## 2. Vercel

1. Na Vercel, escolha Add New → Project e importe o repositório do GitHub.
2. Use a raiz do repositório como Root Directory.
3. Framework Preset: Other. Build Command e Install Command: vazios. Output Directory: public.
   O arquivo vercel.json já define esses valores.
4. Clique em Deploy e abra a URL de produção gerada para conferir a página e o CTA.

A Vercel reserva o plano Hobby para uso pessoal ou não comercial. Para este site de vendas,
utilize um plano que permita atividade comercial, como o Pro.
Documentação: https://vercel.com/docs/project-configuration/vercel-json
Termos: https://vercel.com/legal/terms

## 3. Domínio na Hostinger

1. Registre seu domínio na Hostinger.
2. Na Vercel, abra o projeto → Settings → Domains; adicione o domínio e, se desejar, www.
3. Na Hostinger, abra o gerenciamento do domínio → DNS/Nameservers.
4. Se o DNS está na Hostinger, configure os registros solicitados pela Vercel.
   Normalmente será um registro A para @ e um CNAME para www, quando ambos forem usados.
   Copie os valores exatos mostrados para seu projeto. Não use IPs ou destinos antigos.
   Preserve registros de e-mail (MX/TXT) e outros serviços; ajuste somente registros conflitantes do site.
5. Aguarde a verificação do domínio e o certificado HTTPS na Vercel.
Documentação: https://vercel.com/docs/domains/set-up-custom-domain

## 4. Rastreamento e checkout

- Pixel: Imperio de Postres | LATAM — ID 3080608722298683.
- CTA: https://pay.cakto.com.br/38wwpi2_1538591.
- A página solicita consentimento antes de carregar o pixel e envia PageView e ViewContent.
- A Cakto foi configurada separadamente com API de Conversões, token verificado e Purchase somente para Pix/boleto pagos. Não inclua o token no GitHub ou na página.
- Uma compra real ainda é necessária para confirmar a transmissão ponta a ponta. Após conectar o domínio, use a aba Eventos de teste do Gerenciador de Eventos para testar visitas com o consentimento aceito e o fluxo de checkout. Não gere compras fictícias.
- O objetivo recomendado da campanha é Vendas; o evento para otimização é Purchase.
- Sem alterações na copy, no design, nas imagens ou na lógica do checkout da versão 10.

## Estrutura

    public/
      index.html
      style.css
      config.js
      app.js
      meta-tracking.js
      assets/
    vercel.json
    README.md

Para editar o Pixel ID ou o checkout futuramente, modifique public/config.js e faça um novo commit.
