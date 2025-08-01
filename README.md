# 🧠 Assistente de Saúde com n8n + OCI GenAI + OCI 23ai + Alexa

Este repositório apresenta uma prova de conceito (PoC) de um **assistente inteligente de saúde**, criado com o **n8n**, **LLMs (GenAI)**, **Vector DB**, **WhatsApp** e **Alexa**. A arquitetura é **multicloud**, utilizando recursos do **Oracle Cloud Free Tier** .

---

## 📌 Funcionalidades

- Recebe exames médicos via WhatsApp (PDF ou texto)
- Armazena os exames como vetores em banco vetorial (RAG)
- Permite consultas em linguagem natural ao exame
- Usa LLM (Cohere, Llama ou Grok via OCI GenAI) para gerar respostas
- Integra com Alexa para interação por voz


## ☁️ Requisitos em Nuvem


- Oracle Cloud Free Tier
  - Instância ARM (4 OCPU / 24 GB)
  - Autonomous DB ou Oracle 23ai com vetorização (já no docker compose)
  - OCI GenAI (Cohere, Llama ou Grok)
  - OCI Cache (Redis gerenciado)

- Skill Alexa conectada ao agente via webhook

- WhatsApp API
  - Pode ser WAHA (não oficial) ou Twilio/API oficial


## 💡 Observações


- Para uso 100% gratuito, troque OCI Cache por memória local ou conteiner Redis e utilize LLMs como Qwen 1.7b via Ollama.

- Alexa exige resposta em até 8 segundos → use OCI GenAI, não Ollama local.

- A estrutura do banco vetorial usa uma tabela por usuário, nomeada pelo número de telefone.

