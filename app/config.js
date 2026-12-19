/*
 * CONFIGURAÇÃO — o único arquivo que você edita.
 * Depois de editar, arraste a pasta inteira de novo no Netlify.
 */
window.UD_CONFIG = {
  // Links de compra da Hotmart (checkout) de cada complemento. Vazio = botão "Em breve".
  checkout: {
    "guia-de-aceleracao": "https://pay.cakto.com.br/w5adheb",
    "ancora-da-abundancia": "https://pay.cakto.com.br/38gsvvn",
  },

  // Comunidade no WhatsApp (botão no Início e no Perfil). Vazio = não aparece.
  comunidade: "https://chat.whatsapp.com/KYvCJYlHVunHdidqUzBnBt",

  // "Acelere seus resultados!" (Início e Loja): checkouts da Cakto dos upsells e order bumps.
  acelere: [
    { emoji: "🧭", titulo: "Aceleração de Resultados", linha: "O passo a passo para acelerar seus resultados.", preco: "R$ 197,00", link: "https://pay.cakto.com.br/w5adheb" },
    { emoji: "⚓", titulo: "Âncora da Abundância", linha: "Fixe a abundância na sua rotina, todos os dias.", preco: "R$ 97,00", link: "https://pay.cakto.com.br/38gsvvn" },
    { emoji: "🧲", titulo: "Imã da Prosperidade", linha: "Os 4 itens abaixo juntos, com 30% de desconto.", preco: "R$ 36,94", de: "R$ 52,77", link: "https://pay.cakto.com.br/3dwne6r", destaque: true },
    { emoji: "🎵", titulo: "50 Frequências do Despertar", linha: "Frequências para ouvir no seu dia a dia.", preco: "R$ 14,90", link: "https://pay.cakto.com.br/36n8vex" },
    { emoji: "🌙", titulo: "Reprogramar a Mente Durante o Sono", linha: "Áudios para ouvir enquanto você dorme.", preco: "R$ 17,97", link: "https://pay.cakto.com.br/345npci" },
    { emoji: "♾️", titulo: "Acesso Vitalício", linha: "Seu acesso para sempre, sem prazo.", preco: "R$ 14,90", link: "https://pay.cakto.com.br/yu7vveg" },
    { emoji: "💬", titulo: "Receba no WhatsApp!", linha: "Os materiais direto no seu WhatsApp.", preco: "R$ 5,00", link: "https://pay.cakto.com.br/33pei2x" },
  ],

  // Código que libera cada complemento. Mande o código na página de obrigado ou no e-mail da Hotmart.
  // A compradora digita o código na loja do app, OU abre direto o link:
  //   https://SEU-SITE.netlify.app/#/liberar/GUIA-ACELERA-7Q4K
  codigos: {
    "guia-de-aceleracao": "GUIA-ACELERA-7Q4K",
    "ancora-da-abundancia": "ANCORA-ABUNDA-3M8P",
  },

  // Suporte (aparece no Perfil). WhatsApp só números, com DDI. Vazio = não aparece.
  suporte: {
    whatsapp: "",
    email: "",
  },

  // Liberação dos áudios: quantos já chegam liberados e de quantos em quantos dias libera mais 1.
  // everyDays: 0 = tudo liberado de uma vez.
  liberacao: { initial: 3, everyDays: 1 },
};
