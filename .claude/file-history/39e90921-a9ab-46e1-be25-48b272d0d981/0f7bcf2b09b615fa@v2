# WhatsApp Automação — Sistema Completo

Sistema de **automação de respostas** e **disparo em massa** via WhatsApp usando Baileys.

## Stack
- **Backend**: Node.js + Express + Baileys + Socket.IO
- **Frontend**: React 18 + Vite + Tailwind CSS

## URLs
- Backend: `http://31.97.241.99:3001`
- Frontend: `http://31.97.241.99:5173`

## Instalação

```bash
# Na raiz do projeto
npm install
npm run install:all
```

## Iniciar

```bash
# Inicia backend e frontend juntos
npm run dev
```

Ou separadamente:

```bash
# Backend (porta 3001)
cd backend && npm run dev

# Frontend (porta 5173)
cd frontend && npm run dev
```

## Funcionalidades

### Automação de Respostas
- Gatilhos por palavra-chave, primeira mensagem, qualquer mensagem ou sem resposta
- Condições: cooldown, horário permitido, dias da semana, somente uma vez
- Tipos de resposta: texto, arquivo, sequência com delays
- Variáveis de template: `{business.name}`, `{contact.name}`, `{date}`, etc.

### Disparo em Massa
- Texto ou arquivo (imagem, vídeo, documento)
- Lista de números com normalização automática (DDI 55)
- Delay configurável entre envios (1-30 segundos)
- Agendamento por data/hora
- Progresso em tempo real via WebSocket
- Cancelamento em andamento

### Conexões
- Múltiplas instâncias do WhatsApp
- QR Code via Socket.IO em tempo real
- Reconexão automática com backoff exponencial

## Estrutura de dados

```
backend/data/
├── connections.json    # Instâncias WhatsApp
├── business.json       # Informações do negócio
├── rules.json          # Regras de automação
├── blastHistory.json   # Histórico de disparos
├── automationLog.json  # Log de automações
└── cooldowns.json      # Controle de cooldown

backend/sessions/       # Sessões Baileys (auth state)
backend/src/uploads/    # Arquivos enviados via disparo
```

## Variáveis de template disponíveis

| Variável | Descrição |
|----------|-----------|
| `{business.name}` | Nome do negócio |
| `{business.hours}` | Horário de funcionamento |
| `{business.address}` | Endereço |
| `{business.phone}` | Telefone |
| `{business.email}` | E-mail |
| `{business.website}` | Site |
| `{contact.name}` | Nome do contato |
| `{contact.phone}` | Número do contato |
| `{date}` | Data atual (dd/mm/aaaa) |
| `{time}` | Hora atual (hh:mm) |
| `{weekday}` | Dia da semana por extenso |
