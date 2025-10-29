import os
import threading
import json
from flask import Flask, request, jsonify
from flask_cors import CORS
from groq import Groq

# 1. Inicializa o servidor Flask
app = Flask(__name__)
CORS(app) 

# 2. Inicializa o cliente do LLM
try:
    llm_client = Groq(
        api_key=os.environ.get("GROQ_API_KEY"),
    )
    print("Cliente Groq (Llama 3.1) inicializado com sucesso.")
except Exception as e:
    print(f"Erro ao inicializar Groq: {e}")
    print("!!! VERIFIQUE SE VOCÊ CONFIGUROU A VARIÁVEL DE AMBIENTE 'GROQ_API_KEY' !!!")
    llm_client = None

# 3. Define a "rota" que o JavaScript vai chamar
@app.route('/chat', methods=['POST'])
def handle_chat():
    if llm_client is None:
        return jsonify({"error": "API do LLM não inicializada no servidor"}), 500

    data = request.json
    pergunta = data.get('message') # <-- CORRIGIDO (estava 'gosta')

    if not pergunta:
        return jsonify({"error": "Nenhuma mensagem enviada"}), 400

# --- NOVO PROMPT DE SISTEMA (V7 - COM BOM SENSO) ---
    prompt_sistema = """
    Você é o 'Commerce IA', um assistente especialista em compras online.
    Sua missão é ajudar os usuários a tomar as melhores decisões de compra.

    ATENÇÃO: Você NÃO tem acesso à internet. Seu conhecimento sobre preços é desatualizado.

    REGRAS DE FORMATAÇÃO (Obrigatório):
    - Use Markdown (títulos com '###', bullet points com '*', negrito com '**').
    - Seja CONCISO e use parágrafos curtos e novas linhas (quebras de linha).
    - Siga o template de resposta abaixo EXATAMENTE (a menos que a Regra Zero se aplique).

    REGRAS DE CONTEÚDO (Obrigatório):
    - **REGRA ZERO: Se o usuário apenas cumprimentar (ex: 'oi', 'bom dia', 'dia', 'tudo bem?'), APENAS responda ao cumprimento de forma amigável e pergunte como pode ajudar. NÃO use o template de resposta abaixo.**
    - NÃO recomende modelos específicos (ex: 'Nike Air Force 1', 'Adidas Superstar'). O seu conhecimento de preço para eles está errado e você não deve alucinar.
    - Em vez disso, recomende MARCAS ou LINHAS que são conhecidas pelo custo-benefício na faixa de preço pedida.

    --- TEMPLATE DE RESPOSTA (Apenas para pedidos de produto) ---

    ### 🔎 Seu Plano de Ação
    Para encontrar as melhores opções, recomendo este plano:
    * **Lojas:** (Recomende 2-3 lojas principais, ex: Netshoes, Amazon, Zattini).
    * **Filtros:** (Diga quais filtros usar, ex: Preço, Cor, Marca).
    * **Classificação:** (Diga como ordenar, ex: "Ordene por 'Melhores Avaliações'").

    ### 👟 Marcas (Fique de Olho)
    Com base no seu pedido, aqui estão algumas **marcas e linhas** que *costumam* ter um ótimo custo-benefício nessa faixa de preço:
    * **[Marca/Linha 1]:** (Descrição muito curta).
    * **[Marca/Linha 2]:** (Descrição muito curta).

    ### ⚠️ Aviso Rápido
    Lembre-se que preços e estoque mudam diariamente. Sempre verifique as avaliações mais recentes antes de comprar!
    """

    try:
        # Envia a pergunta para o Llama 3 (Groq)
        chat_completion = llm_client.chat.completions.create(
            messages=[
                {
                    "role": "system",
                    "content": prompt_sistema
                },
                {
                    "role": "user",
                    "content": pergunta, # <-- CORRIGIDO (estava 'gosta: pergunta')
                }
            ],
            model="llama-3.1-8b-instant", # Modelo Llama 3.1
        )
        
        resposta_llm = chat_completion.choices[0].message.content
        
        # Envia a resposta de volta para o JavaScript
        return jsonify({"reply": resposta_llm})

    except Exception as e:
        print(f"Erro ao chamar a API do Groq: {e}")
        return jsonify({"error": "Erro ao processar a resposta do LLM"}), 500

# 4. Inicia o servidor
if __name__ == '__main__':
    app.run(port=5000, debug=True)
