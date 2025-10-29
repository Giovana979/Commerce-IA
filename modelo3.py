import json
import os
import numpy as np
import tkinter as tk
from tkinter import messagebox

# Importações para similaridade de texto (NLP)
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

import threading ### Para evitar que a GUI congele
from groq import Groq ### NOVO: Biblioteca da API do Groq

# === CONFIG ===
DADOS_PATH = 'verdados.json'
SIMILARITY_THRESHOLD = 0.4 # Limite para busca local

# === DADOS ===
try:
    with open(DADOS_PATH, 'r', encoding='utf-8') as f:
        dados = json.load(f)
    if "perguntas" not in dados or "respostas" not in dados:
        raise ValueError("Formato de JSON inválido")
except (FileNotFoundError, json.JSONDecodeError, ValueError):
    dados = {"perguntas": [], "respostas": []}

# === VARIÁVEL DE ESTADO ===
last_asked_pergunta = ""

# === CLIENTE DA API (LLM) ===
### NOVO: Tenta pegar a chave do ambiente
try:
    llm_client = Groq(
        api_key=os.environ.get("GROQ_API_KEY"),
    )
    print("Cliente Groq (Llama) inicializado com sucesso.")
except Exception as e:
    print(f"Erro ao inicializar Groq: {e}")
    print("Verifique se você configurou a variável de ambiente 'GROQ_API_KEY'.")
    llm_client = None

# === SALVAR DADOS ===
def salvar_dados():
    with open(DADOS_PATH, 'w', encoding='utf-8') as f:
        json.dump(dados, f, ensure_ascii=False, indent=4)

# === LÓGICA DE BUSCA NA WEB (EXECUTADA EM SEGUNDO PLANO) ===

### NOVO: Função que usa o Llama 3
def buscar_com_llama_thread(pergunta):
    """
    Executa a busca na API do Groq (Llama 3) em uma thread separada.
    """
    if llm_client is None:
        root.after(0, lambda: exibir_resultado_web("Erro: A API do Llama (Groq) não foi inicializada. Verifique sua API Key."))
        return

    try:
        chat_completion = llm_client.chat.completions.create(
            messages=[
                {
                    "role": "system",
                    "content": "Você é um assistente prestativo. Responda a pergunta do usuário de forma direta e concisa."
                },
                {
                    "role": "user",
                    "content": pergunta,
                }
            ],
            model="llama3-8b-8192", # Modelo Llama 3 (8B)
        )
        
        resposta_llm = chat_completion.choices[0].message.content
        root.after(0, lambda: exibir_resultado_web(resposta_llm))

    except Exception as e:
        print(f"Erro ao chamar a API do Groq: {e}")
        root.after(0, pedir_para_ensinar) # Se o LLM falhar, pede para ensinar

### NOVO: Funções auxiliares para atualizar a GUI (adaptadas)
def exibir_resultado_web(resposta):
    """Atualiza o label com o resultado do Llama (executa na thread principal)"""
    resposta_label.config(text=f"Sistema (Llama 3): {resposta}")
    ensinar_frame.pack_forget()
    feedback_frame.pack_forget()

def pedir_para_ensinar():
    """Pede ao usuário para ensinar a resposta (executa na thread principal)"""
    resposta_label.config(text="Sistema: Não consegui processar. Por favor, me ensine.")
    pergunta_entry.delete(0, tk.END)
    pergunta_entry.insert(0, last_asked_pergunta)
    ensinar_frame.pack()

# === INTERFACE GRÁFICA (GUI) ===
def fazer_pergunta():
    global last_asked_pergunta
    
    ensinar_frame.pack_forget()
    feedback_frame.pack_forget()

    pergunta = pergunta_entry.get().strip()
    if not pergunta:
        return

    last_asked_pergunta = pergunta

    # --- Lógica de IA (Similaridade) ---
    best_score = 0.0
    if dados["perguntas"]:
        try:
            lista_perguntas_conhecidas = dados["perguntas"]
            vectorizer = TfidfVectorizer()
            tfidf_matrix = vectorizer.fit_transform(lista_perguntas_conhecidas)
            pergunta_vec = vectorizer.transform([pergunta])
            similarities = cosine_similarity(pergunta_vec, tfidf_matrix)
            
            best_match_index = np.argmax(similarities)
            best_score = similarities[0, best_match_index]
        except ValueError:
            best_score = 0.0 # Ignora se houver erro (ex: vocabulário vazio)
    
    if best_score >= SIMILARITY_THRESHOLD:
        # Resposta encontrada no JSON local
        resposta_encontrada = dados["respostas"][best_match_index]
        pergunta_correspondente = dados["perguntas"][best_match_index]
        
        resposta_label.config(text=f"Sistema (Local): {resposta_encontrada} \n\n(Baseado na pergunta: '{pergunta_correspondente}')")
        feedback_frame.pack(pady=5)
    else:
        ### MUDANÇA PRINCIPAL AQUI ###
        # Se a similaridade for muito baixa, busca com Llama
        if llm_client is None:
             resposta_label.config(text="Sistema: API do Llama não configurada. Por favor, me ensine.")
             ensinar_frame.pack()
             return

        resposta_label.config(text="Sistema: Não achei localmente... Consultando Llama 3...")
        
        # Inicia a busca em uma thread separada
        threading.Thread(target=buscar_com_llama_thread, args=(pergunta,), daemon=True).start()


def ensinar_resposta():
    nova_pergunta = pergunta_entry.get().strip()
    nova_resposta = resposta_entry.get().strip()

    if not nova_resposta or not nova_pergunta:
        messagebox.showwarning("Aviso", "A pergunta e a resposta não podem estar vazias.")
        return

    dados["perguntas"].append(nova_pergunta)
    dados["respostas"].append(nova_resposta)
    
    salvar_dados()

    resposta_label.config(text="Sistema: Aprendido localmente! Obrigado.")
    resposta_entry.delete(0, tk.END)
    pergunta_entry.delete(0, tk.END)
    ensinar_frame.pack_forget()
    feedback_frame.pack_forget() 

# --- Funções de Feedback ---
def handle_resposta_certa():
    feedback_frame.pack_forget()
    resposta_label.config(text="Sistema: Ótimo! Fico feliz em ajudar.")
    pergunta_entry.delete(0, tk.END)

def handle_resposta_errada():
    feedback_frame.pack_forget()
    
    resposta_label.config(text=f"Sistema: Entendido. Qual é a resposta correta para:\n'{last_asked_pergunta}'?")
    
    pergunta_entry.delete(0, tk.END)
    pergunta_entry.insert(0, last_asked_pergunta)
    
    resposta_entry.delete(0, tk.END)
    ensinar_frame.pack()


# --- Configuração da Janela Principal ---
root = tk.Tk()
root.title("Assistente Inteligente (Llama 3 + Local)")
root.geometry("500x400")

main_frame = tk.Frame(root, padx=10, pady=10)
main_frame.pack(fill=tk.BOTH, expand=True)

tk.Label(main_frame, text="Faça sua pergunta:").pack(anchor='w')
pergunta_entry = tk.Entry(main_frame, width=50)
pergunta_entry.pack(fill=tk.X, pady=(0, 5))

tk.Button(main_frame, text="Enviar Pergunta", command=fazer_pergunta).pack(pady=5)
resposta_label = tk.Label(main_frame, text="Sistema: Olá! Como posso ajudar?", wraplength=480, justify='left', anchor='nw', height=6)
resposta_label.pack(pady=10, anchor='w', fill=tk.X)

# --- Frame de Feedback (inicialmente oculto) ---
feedback_frame = tk.Frame(main_frame)
tk.Label(feedback_frame, text="A resposta está correta?").pack()
tk.Button(feedback_frame, text="✔ Sim (Correta)", command=handle_resposta_certa, background="#4CAF50", foreground="white", width=15).pack(side=tk.LEFT, padx=10)
tk.Button(feedback_frame, text="✖ Não (Errada)", command=handle_resposta_errada, background="#F44336", foreground="white", width=15).pack(side=tk.LEFT, padx=10)


# --- Frame para Ensinar (inicialmente oculto) ---
ensinar_frame = tk.Frame(main_frame)
tk.Label(ensinar_frame, text="Ensine a resposta correta:").pack(anchor='w')
resposta_entry = tk.Entry(ensinar_frame, width=50)
resposta_entry.pack(fill=tk.X, pady=(0, 5))
tk.Button(ensinar_frame, text="Confirmar e Ensinar", command=ensinar_resposta).pack(pady=5)

root.mainloop()