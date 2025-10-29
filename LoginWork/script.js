// Definir as variáveis de cores para cada tema
const themes = {
    light: {
        '--sidebar-bg': '#f7f7f8',
        '--chat-bg-gradient-start': '#ffffff',
        '--chat-bg-gradient-end': '#f5f5f5',
        '--active-item-bg': '#e5e5e5',
        '--text-primary': '#1a1a1a',
        '--text-secondary': '#4a4a4a',
        '--border-color': '#e0e0e0',
        '--input-bg': '#ffffff',
        '--hover-bg': '#eeeeee',
        '--hotbar-bg': '#ffffff',
        '--hover-yellow': '#fff3d9',
        '--menu-bg': '#ffffff',
        '--menu-option-bg': '#f7f7f8',
        '--hover-menu-option-bg': '#f0f0f0'
    },
    dark: {
        '--sidebar-bg': '#202123',
        '--chat-bg-gradient-start': '#343541',
        '--chat-bg-gradient-end': '#2e3b4a',
        '--active-item-bg': '#343541',
        '--text-primary': '#ffffff',
        '--text-secondary': '#a2a2a2',
        '--border-color': '#444654',
        '--input-bg': '#40414f',
        '--hover-bg': '#2a2b2e',
        '--hotbar-bg': '#171719',
        '--hover-yellow': '#4B412B',
        '--menu-bg': '#0D0D0D',
        '--menu-option-bg': '#202123',
        '--hover-menu-option-bg': '#343541'
    }
};

// Template para criar mensagens do usuário
function createUserMessageHTML(message) {
    return `
        <div class="message-wrapper">
            <div class="message user-message">
                <div class="message-content">
                    <p>${message}</p>
                    <button class="message-options-button">
                        <i class="bi bi-three-dots-vertical"></i>
                    </button>
                    <div class="message-options-menu">
                        <ul>
                            <li class="delete-option"><i class="bi bi-trash"></i>Excluir</li>
                        </ul>
                    </div>
                </div>
                <div class="avatar user-avatar">Y</div>
            </div>
        </div>
    `;
}

// Template para criar mensagens do ChatGPT
function createGPTMessageHTML(message) {
    // 1. ADICIONE ESTA LINHA:
    // Isso troca as quebras de linha (\n) por quebras de linha de HTML (<br>)
    const formattedMessage = message.replace(/\n/g, '<br>');

    return `
        <div class="message-wrapper">
            <div class="message gpt-message">
                <div class="avatar gpt-avatar">
                    <svg width="24" height="24" viewBox="0 0 41 41" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M35.5 11.5C35.5 16.891 34.613 22.146 32.955 26.932C31.297 31.718 28.91 35.881 25.968 39.113C23.026 35.881 20.639 31.718 18.981 26.932C17.323 22.146 16.436 16.891 16.436 11.5C16.436 6.109 20.474 1.5 25.968 1.5C31.462 1.5 35.5 6.109 35.5 11.5Z" stroke="white" stroke-width="2"></path>
                        <path d="M14.5 21C14.5 25.045 13.291 28.938 11.026 32.25C8.761 35.562 5.546 38.125 1.5 39.5C5.546 38.125 8.761 35.562 11.026 32.25C13.291 28.938 14.5 25.045 14.5 21C14.5 16.955 11.026 13.75 8.5 11.5C6.5 13.75 5.5 15.5 5.5 21C5.5 25.045 6.709 28.938 8.974 32.25C11.239 35.562 14.454 38.125 18.5 39.5C14.454 38.125 11.239 35.562 8.974 32.25C6.709 28.938 5.5 25.045 5.5 21" stroke="white" stroke-width="2"></path>
                    </svg>
                </div>
                <div class="message-content">
                    <p>${formattedMessage}</p>
                    <button class="message-options-button">
                        <i class="bi bi-three-dots-vertical"></i>
                    </button>
                    <div class="message-options-menu">
                        <ul>
                            <li class="delete-option"><i class="bi bi-trash"></i>Excluir</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    `;
}

document.addEventListener('DOMContentLoaded', () => {
    // --- Lógica do Chat ---
    const messageInput = document.getElementById('message-input');
    const sendButton = document.getElementById('send-button');

    function getCurrentChat() {
        const activeChat = document.querySelector('.chat-messages.active');
        if (!activeChat) {
            const firstChat = document.querySelector('.chat-messages');
            if (firstChat) {
                firstChat.classList.add('active');
                return firstChat;
            }
        }
        return activeChat;
    }

    function scrollToBottom() {
        const currentChat = getCurrentChat();
        if (currentChat) {
            currentChat.scrollTop = currentChat.scrollHeight;
        }
    }

    function addMessage(message, isUser = true) {
        const currentChat = getCurrentChat();
        if (!currentChat) return;

        // Limpa qualquer mensagem de erro anterior
        messageInput.classList.remove('error');
        
        // Cria e adiciona a mensagem
        const messageHTML = isUser ? createUserMessageHTML(message) : createGPTMessageHTML(message);
        currentChat.insertAdjacentHTML('beforeend', messageHTML);
        
        // Configura os event listeners da nova mensagem
        const newMessage = currentChat.lastElementChild;
        const optionsButton = newMessage.querySelector('.message-options-button');
        const optionsMenu = newMessage.querySelector('.message-options-menu');
        
        if (optionsButton && optionsMenu) {
            optionsButton.addEventListener('click', (event) => {
                event.stopPropagation();
                // Fecha outros menus abertos
                document.querySelectorAll('.message-options-menu.show').forEach(menu => {
                    if (menu !== optionsMenu) menu.classList.remove('show');
                });
                optionsMenu.classList.toggle('show');
            });
        }

        // Rola para o final com animação suave
        scrollToBottom();
    }

    function simulateResponse(userMessage) {
        // Simula uma resposta básica do ChatGPT
        let response;
        const lowercaseMessage = userMessage.toLowerCase();
        
        if (lowercaseMessage.includes('olá') || lowercaseMessage.includes('oi')) {
            response = "Olá! Como posso ajudar você hoje?";
        } else if (lowercaseMessage.includes('ajuda')) {
            response = "Claro! Estou aqui para ajudar. O que você gostaria de saber?";
        } else if (lowercaseMessage.includes('obrigado')) {
            response = "Por nada! Se precisar de mais alguma coisa, é só me perguntar.";
        } else {
            response = "Entendi sua mensagem. Como posso ajudar com isso?";
        }

        // Simula um pequeno delay antes de mostrar a resposta
        setTimeout(() => {
            addMessage(response, false);
        }, 1000);
    }

    async function handleSendMessage() {
        const message = messageInput.value.trim();
        if (!message) {
            messageInput.classList.add('error');
            messageInput.focus();
            return;
        }
        
        // Desabilita o input e o botão durante o envio
        messageInput.disabled = true;
        sendButton.disabled = true;
        
        // Adiciona a mensagem do usuário
        addMessage(message, true);
        messageInput.value = '';
        
        // Mostra indicador de digitação
        const typingIndicator = document.createElement('div');
        typingIndicator.className = 'typing-indicator';
        typingIndicator.innerHTML = '<span></span><span></span><span></span>';
        getCurrentChat().appendChild(typingIndicator);
        scrollToBottom(); // Rola para ver o indicador

        // --- NOVA LÓGICA DE API ---
        try {
            // 1. "Liga" para o seu servidor Python (app.py)
            const response = await fetch('http://127.0.0.1:5000/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ message: message }) // Envia a mensagem do usuário
            });

            // Remove o indicador de digitação
            typingIndicator.remove();

            if (!response.ok) {
                // Se o servidor Python der erro
                const errorData = await response.json();
                addMessage(`Erro no servidor: ${errorData.error || 'Tente novamente.'}`, false);
            } else {
                // 2. Pega a resposta do Llama 3 que o Python enviou
                const data = await response.json();
                addMessage(data.reply, false); // Adiciona a resposta da IA
            }

        } catch (error) {
            // Se o servidor Python estiver desligado ou houver erro de rede
            typingIndicator.remove();
            console.error('Erro ao conectar com o servidor:', error);
            addMessage('Não foi possível conectar ao assistente. (Verifique se o servidor Python está rodando)', false);
        }
        // --- FIM DA NOVA LÓGICA ---
        
        // Reabilita o input e o botão
        messageInput.disabled = false;
        sendButton.disabled = false;
        messageInput.focus();
    }

    // Event listeners para envio de mensagem
    sendButton.addEventListener('click', handleSendMessage);
    messageInput.addEventListener('keypress', (event) => {
        if (event.key === 'Enter') {
            handleSendMessage();
        }
    });

    // --- Lógica de Navegação entre Chats ---
    const chatLinks = document.querySelectorAll('.history-section li');
    const chatContainers = document.querySelectorAll('.chat-messages');

    // Função para trocar de chat
    function switchChat(chatId) {
        // Remove a classe active de todos os chats
        chatContainers.forEach(container => {
            container.classList.remove('active');
        });

        // Remove a classe active de todos os links
        chatLinks.forEach(link => {
            link.classList.remove('active');
        });

        // Ativa o chat selecionado
        const selectedChat = document.querySelector(`[data-chat-id="${chatId}"]`);
        const selectedLink = document.querySelector(`li[data-chat-id="${chatId}"]`);

        if (selectedChat) {
            selectedChat.classList.add('active');
        }

        if (selectedLink) {
            selectedLink.classList.add('active');
        }
    }

    // Event listeners para os links do chat
    chatLinks.forEach(link => {
        link.addEventListener('click', () => {
            const chatId = link.getAttribute('data-chat-id');
            if (chatId) {
                switchChat(chatId);
            }
        });
    });

    // Ativa o primeiro chat por padrão
    const firstChat = chatLinks[0];
    if (firstChat) {
        const chatId = firstChat.getAttribute('data-chat-id');
        if (chatId) {
            switchChat(chatId);
        }
    }

    // --- Lógica das Mensagens ---
    const messageOptionsButtons = document.querySelectorAll('.message-options-button');
    let currentMessageMenu = null;

    messageOptionsButtons.forEach(button => {
        button.addEventListener('click', (event) => {
            event.stopPropagation();
            const menu = button.nextElementSibling;

            // Fecha o menu atual se estiver aberto
            if (currentMessageMenu && currentMessageMenu !== menu) {
                currentMessageMenu.classList.remove('show');
            }

            // Toggle do menu atual
            menu.classList.toggle('show');
            currentMessageMenu = menu;

            // Posiciona o menu
            const rect = button.getBoundingClientRect();
            menu.style.top = '24px';
            menu.style.right = '0';
        });
    });

    // Fecha o menu ao clicar fora
    document.addEventListener('click', (event) => {
        if (currentMessageMenu && !event.target.closest('.message-options-button')) {
            currentMessageMenu.classList.remove('show');
            currentMessageMenu = null;
        }
    });

    // Funcionalidade de exclusão de mensagem
    document.addEventListener('click', (event) => {
        const deleteOption = event.target.closest('.message-options-menu .delete-option');
        if (deleteOption) {
            const messageWrapper = deleteOption.closest('.message-wrapper');
            if (messageWrapper) {
                // Animação de fade out
                messageWrapper.style.transition = 'opacity 0.3s ease';
                messageWrapper.style.opacity = '0';
                
                // Remove a mensagem após a animação
                setTimeout(() => {
                    messageWrapper.remove();
                }, 300);
            }
            // Fecha o menu
            if (currentMessageMenu) {
                currentMessageMenu.classList.remove('show');
                currentMessageMenu = null;
            }
        }
    });

    // --- Lógica do Tema ---
    const themeButton = document.querySelector('.profile-menu li:nth-child(2)');
    const themeMenu = document.getElementById('theme-menu');
    const lightTheme = document.getElementById('theme-light');
    const darkTheme = document.getElementById('theme-dark');

    // Carregar tema salvo
    const savedTheme = localStorage.getItem('theme') || 'dark';
    applyTheme(savedTheme);

    themeButton.addEventListener('click', (event) => {
        event.stopPropagation();
        const rect = themeButton.getBoundingClientRect();
        themeMenu.style.top = rect.top + 'px';
        themeMenu.style.left = (rect.right + 5) + 'px';
        themeMenu.classList.toggle('show');
        profileMenu.classList.remove('show');
    });

    lightTheme.addEventListener('click', () => {
        applyTheme('light');
        themeMenu.classList.remove('show');
    });

    darkTheme.addEventListener('click', () => {
        applyTheme('dark');
        themeMenu.classList.remove('show');
    });

    window.addEventListener('click', (event) => {
        if (!themeMenu.contains(event.target) && !themeButton.contains(event.target)) {
            themeMenu.classList.remove('show');
        }
    });

    function applyTheme(themeName) {
        const root = document.documentElement;
        const themeColors = themes[themeName];
        Object.entries(themeColors).forEach(([property, value]) => {
            root.style.setProperty(property, value);
        });
        localStorage.setItem('theme', themeName);

        // Atualizar classe ativa no menu
        document.querySelectorAll('#theme-menu li').forEach(item => {
            item.classList.remove('active');
        });
        document.getElementById(`theme-${themeName}`).classList.add('active');
    }

    // --- Lógica do Login ---
    const loginSection = document.querySelector('.sidebar-login-section');
    if (loginSection) {
        loginSection.addEventListener('click', () => {
            window.location.href = 'login.html';
        });
    }

    // --- Lógica do Menu Sidebar ---
    const menuToggleButton = document.getElementById('menu-toggle-btn');
    const openMenuButton = document.getElementById('open-menu-btn');
    const chatContainer = document.getElementById('chat-container');

    if (menuToggleButton) {
        menuToggleButton.addEventListener('click', () => {
            chatContainer.classList.add('sidebar-collapsed');
        });
    }

    if (openMenuButton) {
        openMenuButton.addEventListener('click', () => {
            chatContainer.classList.remove('sidebar-collapsed');
        });
    }

    // --- Lógica do Menu do Perfil ---
    const profileOptionsBtn = document.getElementById('profile-options-btn');
    const profileMenu = document.getElementById('profile-menu');

    if (profileOptionsBtn && profileMenu) {
        profileOptionsBtn.addEventListener('click', (event) => {
            event.stopPropagation(); 
            profileMenu.classList.toggle('show');
        });

        window.addEventListener('click', (event) => {
            if (profileMenu.classList.contains('show') && !profileMenu.contains(event.target) && event.target !== profileOptionsBtn) {
                 profileMenu.classList.remove('show');
            }
        });
    }

    // --- Lógica do Menu de Opções do Histórico ---
    const historyOptionsMenus = document.querySelectorAll('.history-item-options');
    const historyOptionsMenu = document.getElementById('history-options-menu');
    let currentActiveHistoryMenuButton = null;

    historyOptionsMenus.forEach(button => {
        button.addEventListener('click', (event) => {
            event.stopPropagation();

            if (currentActiveHistoryMenuButton === button) {
                historyOptionsMenu.classList.remove('show');
                currentActiveHistoryMenuButton = null;
                return;
            }

            if (currentActiveHistoryMenuButton && currentActiveHistoryMenuButton !== button) {
                historyOptionsMenu.classList.remove('show');
            }

            const rect = button.getBoundingClientRect();
            
            historyOptionsMenu.style.top = `${rect.top + window.scrollY}px`;
            
            // MUDANÇA: Alterada a lógica de posicionamento para a direita do botão
            historyOptionsMenu.style.left = `${rect.right + window.scrollX + 5}px`; // 5px de espaçamento

            historyOptionsMenu.classList.add('show');
            currentActiveHistoryMenuButton = button;
        });
    });

    window.addEventListener('click', (event) => {
        if (historyOptionsMenu.classList.contains('show') && !historyOptionsMenu.contains(event.target) && !event.target.closest('.history-item-options')) {
            historyOptionsMenu.classList.remove('show');
            currentActiveHistoryMenuButton = null;
        }
    });

    window.addEventListener('scroll', () => {
        if (historyOptionsMenu.classList.contains('show')) {
            historyOptionsMenu.classList.remove('show');
            currentActiveHistoryMenuButton = null;
        }
    });

    window.addEventListener('resize', () => {
        if (historyOptionsMenu.classList.contains('show')) {
            historyOptionsMenu.classList.remove('show');
            currentActiveHistoryMenuButton = null;
        }
    });

    // Função para excluir um chat
    function deleteChat(chatElement) {
        // Adicionar animação de fade out
        chatElement.style.transition = 'opacity 0.3s ease';
        chatElement.style.opacity = '0';
        
        // Remover o elemento após a animação
        setTimeout(() => {
            chatElement.remove();
            // Se não houver mais chats na seção, remover a seção
            const section = chatElement.closest('.history-section');
            if (section && section.querySelectorAll('li').length === 0) {
                section.remove();
            }
        }, 300);
    }

    // Event listener para o botão de excluir no menu de opções
    document.querySelector('.history-options-menu').addEventListener('click', (event) => {
        const deleteButton = event.target.closest('li:last-child');
        if (deleteButton) {
            // Encontrar o chat atual que está sendo excluído
            const currentChat = currentActiveHistoryMenuButton.closest('li');
            if (currentChat) {
                deleteChat(currentChat);
                historyOptionsMenu.classList.remove('show');
                currentActiveHistoryMenuButton = null;
            }
        }
    });
});