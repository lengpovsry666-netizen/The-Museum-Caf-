// ===========================
// Enhanced Fixed Chatbot Logic v2.0
// ===========================

class MuseumCafeChatbot {
    constructor() {
        this.isOpen = false;
        this.messages = [];
        this.isTyping = false;
        this.currentLanguage = 'en'; // Default to English
        this.init();
    }

    init() {
        this.createChatbotElements();
        this.bindEvents();
        this.loadInitialMessages();
        this.detectLanguage();
    }

    createChatbotElements() {
        // Create chatbot container
        this.container = document.createElement('div');
        this.container.className = 'chatbot-container';
        this.container.innerHTML = `
            <button class="chatbot-toggle" aria-label="Open chatbot">
                <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H6l-2 2V4h16v12z"/>
                </svg>
            </button>
            <div class="chatbot-window">
                <div class="chatbot-header">
                    <div class="chatbot-avatar">
                        <svg viewBox="0 0 24 24" fill="currentColor">
                            <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
                        </svg>
                    </div>
                    <div class="chatbot-header-info">
                        <h3>${this.getText('chatbotTitle')}</h3>
                        <p>
                            ${this.getText('onlineStatus')}
                            <span class="status-indicator"></span>
                        </p>
                    </div>
                    <button class="chatbot-close" aria-label="Close chatbot">&times;</button>
                </div>
                <div class="chat-messages" id="chatMessages">
                    <!-- Messages will be added here -->
                </div>
                <div class="typing-indicator" id="typingIndicator">
                    <div class="typing-dots">
                        <div class="typing-dot"></div>
                        <div class="typing-dot"></div>
                        <div class="typing-dot"></div>
                    </div>
                </div>
                <div class="quick-actions">
                    <button class="quick-action-btn" data-action="menu">${this.getText('quickMenu')}</button>
                    <button class="quick-action-btn" data-action="hours">${this.getText('quickHours')}</button>
                    <button class="quick-action-btn" data-action="location">${this.getText('quickLocation')}</button>
                    <button class="quick-action-btn" data-action="reservation">${this.getText('quickReservation')}</button>
                </div>
                <div class="chat-input-area">
                    <input type="text" class="chat-input" placeholder="${this.getText('inputPlaceholder')}" maxlength="500">
                    <button class="chat-send-btn" aria-label="Send message">
                        <svg viewBox="0 0 24 24" fill="currentColor">
                            <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
                        </svg>
                    </button>
                </div>
            </div>
        `;
        
        document.body.appendChild(this.container);
    }

    bindEvents() {
        const toggleBtn = this.container.querySelector('.chatbot-toggle');
        const closeBtn = this.container.querySelector('.chatbot-close');
        const sendBtn = this.container.querySelector('.chat-send-btn');
        const input = this.container.querySelector('.chat-input');
        const quickActions = this.container.querySelectorAll('.quick-action-btn');

        // Toggle chatbot
        toggleBtn.addEventListener('click', () => this.toggleChat());
        closeBtn.addEventListener('click', () => this.closeChat());

        // Send message
        sendBtn.addEventListener('click', () => this.sendMessage());
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.sendMessage();
        });

        // Quick actions
        quickActions.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const action = e.target.dataset.action;
                this.handleQuickAction(action);
            });
        });

        // Close on outside click
        document.addEventListener('click', (e) => {
            if (!this.container.contains(e.target) && this.isOpen) {
                this.closeChat();
            }
        });
    }

    detectLanguage() {
        // Detect current page language
        const currentPath = window.location.pathname;
        if (currentPath.includes('/en/')) {
            this.currentLanguage = 'en';
        } else {
            this.currentLanguage = 'km';
        }
    }

    getText(key) {
        const translations = {
            en: {
                chatbotTitle: 'Museum Café Assistant',
                onlineStatus: 'Online',
                quickMenu: 'Menu',
                quickHours: 'Hours',
                quickLocation: 'Location',
                quickReservation: 'Reserve',
                inputPlaceholder: 'Type your message...',
                greeting: 'Hello! Welcome to The Museum Café. How can I help you today?',
                menuInfo: 'Our menu features premium Khmer cuisine, international dishes, and specialty coffee. Would you like to see our full menu?',
                hoursInfo: 'We are open daily from 9:00 AM to 10:00 PM, 7 days a week.',
                locationInfo: 'We are located at Preah Ang Makhak Vann (Street 178), Phnom Penh, Cambodia.',
                reservationInfo: 'You can make a reservation by calling us at +855 86 685 665 or visiting our contact page.',
                thankYou: 'Thank you for visiting The Museum Café!',
                defaultResponse: "I'm here to help with information about our café. You can ask about our menu, opening hours, location, or make a reservation."
            },
            km: {
                chatbotTitle: 'ជំនួយការ Museum Café',
                onlineStatus: 'អ៊ីនធឺណែត',
                quickMenu: 'ម៉ឺនុយ',
                quickHours: 'ម៉ោង',
                quickLocation: 'ទីតាំង',
                quickReservation: 'កក់តុ',
                inputPlaceholder: 'វាយបញ្ចូលសាររបស់អ្នក...',
                greeting: 'សួស្តី! ស្វាគមន៍មកកាន់ The Museum Café។ តើខ្ញុំអាចជួយអ្នកបានយ៉ាងដូចម្តេចថ្ងៃនេះ?',
                menuInfo: 'ម៉ឺនុយរបស់យើងមានម្ហូបខ្មែរពិសេស ម្ហូបអន្តរជាតិ និងកាហ្វេពិសេស។ តើអ្នកចង់មើលម៉ឺនុយពេញលេញរបស់យើងទេ?',
                hoursInfo: 'យើងបើករាល់ថ្ងៃពីម៉ោង ៩:០០ ព្រឹក ដល់ ១០:០០ យប់ ៧ ថ្ងៃក្នុងមួយសប្តាហ៍។',
                locationInfo: 'យើងតាំងនៅតាម Preah Ang Makhak Vann (ផ្លូវ ១៧៨) ភ្នំពេញ ព្រះរាជាណាចក្រកម្ពុជា។',
                reservationInfo: 'អ្នកអាចកក់តុបានដោយការហៅទៅលេខ +855 86 685 665 ឬទស្សនាទំព័រទាក់ទងរបស់យើង។',
                thankYou: 'សូមអរគុណសម្រាប់ការទស្សនាទៅកាន់ The Museum Café!',
                defaultResponse: "ខ្ញុំនៅទីនេះដើម្បីជួយផ្តល់ព័ត៌មានអំពីកាហ្វេរបស់យើង។ អ្នកអាចសួរអំពីម៉ឺនុយ ម៉ោងបើក ទីតាំង ឬកក់តុបាន។"
            }
        };
        
        return translations[this.currentLanguage][key] || translations['en'][key];
    }

    loadInitialMessages() {
        setTimeout(() => {
            this.addBotMessage(this.getText('greeting'));
        }, 1000);
    }

    toggleChat() {
        this.isOpen = !this.isOpen;
        const window = this.container.querySelector('.chatbot-window');
        
        if (this.isOpen) {
            window.classList.add('active');
            this.container.querySelector('.chat-input').focus();
            // Scroll to bottom of messages
            setTimeout(() => {
                const messagesContainer = this.container.querySelector('.chat-messages');
                messagesContainer.scrollTop = messagesContainer.scrollHeight;
            }, 300);
        } else {
            window.classList.remove('active');
        }
    }

    closeChat() {
        this.isOpen = false;
        this.container.querySelector('.chatbot-window').classList.remove('active');
    }

    sendMessage() {
        const input = this.container.querySelector('.chat-input');
        const message = input.value.trim();
        
        if (!message || this.isTyping) return;

        // Add user message
        this.addUserMessage(message);
        input.value = '';

        // Simulate bot response
        this.simulateBotResponse(message);
    }

    addUserMessage(text) {
        const messagesContainer = this.container.querySelector('.chat-messages');
        const messageElement = document.createElement('div');
        messageElement.className = 'chat-message user-message';
        messageElement.innerHTML = `
            <p>${this.escapeHtml(text)}</p>
            <div class="chat-message-time">${this.getCurrentTime()}</div>
        `;
        messagesContainer.appendChild(messageElement);
        this.messages.push({ type: 'user', text, timestamp: Date.now() });
        this.scrollToBottom();
    }

    addBotMessage(text) {
        const messagesContainer = this.container.querySelector('.chat-messages');
        const messageElement = document.createElement('div');
        messageElement.className = 'chat-message bot-message';
        messageElement.innerHTML = `
            <p>${this.escapeHtml(text)}</p>
            <div class="chat-message-time">${this.getCurrentTime()}</div>
        `;
        messagesContainer.appendChild(messageElement);
        this.messages.push({ type: 'bot', text, timestamp: Date.now() });
        this.scrollToBottom();
    }

    showTypingIndicator() {
        this.isTyping = true;
        const indicator = this.container.querySelector('#typingIndicator');
        indicator.classList.add('active');
        this.scrollToBottom();
    }

    hideTypingIndicator() {
        this.isTyping = false;
        const indicator = this.container.querySelector('#typingIndicator');
        indicator.classList.remove('active');
    }

    simulateBotResponse(userMessage) {
        this.showTypingIndicator();
        
        // Analyze user message and generate appropriate response
        const response = this.generateResponse(userMessage.toLowerCase());
        
        setTimeout(() => {
            this.hideTypingIndicator();
            this.addBotMessage(response);
        }, 1500 + Math.random() * 1000); // Random delay between 1.5-2.5 seconds
    }

    generateResponse(message) {
        // Enhanced response system with expanded knowledge
        const responses = {
            en: {
                menu: this.getText('menuInfo') + " We also offer seasonal specials, signature cocktails, and cater to various dietary needs.",
                hours: this.getText('hoursInfo') + " Happy hour daily 3-6 PM with 20% off cocktails and appetizers.",
                location: this.getText('locationInfo') + " Easily accessible by taxi or tuk-tuk, with street parking available.",
                reservation: this.getText('reservationInfo') + " For groups over 20, we recommend booking 2-3 days in advance.",
                hello: "Hello! How can I assist you with The Museum Café today? We're open for dine-in, takeout, and catering services.",
                thanks: this.getText('thankYou') + " Enjoy your visit to our café!",
                goodbye: "Goodbye! Have a wonderful day and come visit us soon!",
                default: this.getText('defaultResponse') + " You can also ask about our seasonal menu, happy hour specials, or event hosting services."
            },
            km: {
                menu: this.getText('menuInfo') + " យើងក៏មានម្ហូបពិសេសរដូវ កាហ្វេពិសេស និងអាហារសម្រាប់ប្រភេទអាហារផ្សេងៗផងដែរ។",
                hours: this.getText('hoursInfo') + " ម៉ោងសប្បសាររាល់ថ្ងៃពីម៉ោង ៣-៦ យប់ ដោយមានការបញ្ចុះតម្លៃ ២០% លើកាហ្វេពិសេស និងថ្នាំម្ហូប។",
                location: this.getText('locationInfo') + " អាចចូលដំណើរដោយតាក់ស៊ី ឬទុកទុកបានយ៉ាងងាយស្រួល ដោយមានកន្លែងចតរថយន្តនៅជិតៗ។",
                reservation: this.getText('reservationInfo') + " សម្រាប់ក្រុមលើស ២០ នាក់ យើងណែនាំឱ្យកក់មុន ២-៣ ថ្ងៃ។",
                hello: "សួស្តី! តើខ្ញុំអាចជួយអ្នកដោយរបៀបណាជាមួយ The Museum Café ថ្ងៃនេះ? យើងបើកសម្រាប់ការទទួលទាននៅកន្លែង ការយកទៅ និងសេវាកម្មចំណាន។",
                thanks: this.getText('thankYou') + " សូមរីករាយជាមួយការទស្សនាកាហ្វេរបស់យើង!",
                goodbye: "លាហើយ! សូមមានថ្ងៃដ៏សប្បាយរាក់ទាក់ ហើយសូមមកទស្សនាយើងឆាប់ៗ!",
                default: this.getText('defaultResponse') + " អ្នកក៏អាចសួរអំពីម៉ឺនុយរដូវ ពិសេសម៉ោងសប្បសារ ឬសេវាកម្មព្រឹត្តិការណ៍ផងដែរ។"
            }
        };

        const langResponses = responses[this.currentLanguage];
        
        // Enhanced keyword detection with expanded categories
        if (message.includes('menu') || message.includes('ម៉ឺនុយ') || message.includes('food') || message.includes('eat') || message.includes('dish')) {
            return langResponses.menu;
        } else if (message.includes('hour') || message.includes('ម៉ោង') || message.includes('time') || message.includes('open') || message.includes('close')) {
            return langResponses.hours;
        } else if (message.includes('location') || message.includes('ទីតាំង') || message.includes('address') || message.includes('where') || message.includes('direction')) {
            return langResponses.location;
        } else if (message.includes('reserve') || message.includes('កក់') || message.includes('book') || message.includes('table') || message.includes('party')) {
            return langResponses.reservation;
        } else if (message.includes('hello') || message.includes('hi') || message.includes('សួស្តី') || message.includes('greetings')) {
            return langResponses.hello;
        } else if (message.includes('thanks') || message.includes('thank') || message.includes('អរគុណ') || message.includes('appreciate')) {
            return langResponses.thanks;
        } else if (message.includes('bye') || message.includes('goodbye') || message.includes('លាហើយ') || message.includes('see you')) {
            return langResponses.goodbye;
        } else if (message.includes('special') || message.includes('happy hour') || message.includes('promotion') || message.includes('ពិសេស') || message.includes('សប្បសារ')) {
            if (this.currentLanguage === 'en') {
                return "Our happy hour runs daily from 3-6 PM with 20% off cocktails and appetizers. We also feature seasonal menu specials and live traditional music Friday-Sunday evenings.";
            } else {
                return "ម៉ោងសប្បសាររបស់យើងគឺរាល់ថ្ងៃពីម៉ោង ៣-៦ យប់ ដោយមានការបញ្ចុះតម្លៃ ២០% លើកាហ្វេពិសេស និងថ្នាំម្ហូប។ យើងក៏មានម្ហូបពិសេសរដូវ និងតន្រ្តីប្រពៃណីរាល់ថ្ងៃសុក្រ-អាទិត្យពេលយប់ផងដែរ។";
            }
        } else if (message.includes('event') || message.includes('wedding') || message.includes('birthday') || message.includes('ព្រឹត្តិការណ៍') || message.includes('អាពាហ៍ពិពាហ៍')) {
            if (this.currentLanguage === 'en') {
                return "We host weddings, corporate events, birthday parties, and cultural celebrations. Our venue accommodates 20-300 guests with private rooms, catering, and audio/visual equipment. Contact us for customized packages.";
            } else {
                return "យើងរៀបចំពិធីអាពាហ៍ពិពាហ៍ ព្រឹត្តិការណ៍ក្រុមហ៊ុន ពិធីថ្ងៃកំណើត និងពិធីបុណ្យវប្បធម៌។ កន្លែងរបស់យើងអាចទទួលបាន ២០-៣០០ នាក់ ដោយមានបន្ទប់ឯកជន សេវាកម្មចំណាន និងគ្រឿងផ្សព្វផ្សាយ។ ទាក់ទងយើងសម្រាប់កញ្ចប់ផ្ទាល់ខ្លួន។";
            }
        } else if (message.includes('dietary') || message.includes('vegetarian') || message.includes('vegan') || message.includes('បូជា') || message.includes('វេហ្សីតារីយ៉ង')) {
            if (this.currentLanguage === 'en') {
                return "We offer vegetarian, vegan, gluten-free, and halal options. Please inform us of any dietary restrictions when making reservations, and our chefs will accommodate your needs.";
            } else {
                return "យើងមានជម្រើសបូជា វេហ្សីតារីយ៉ង អាហារឥត gluten និង halal។ សូមប្រាប់យើងអំពីការហាមឃាត់អាហារនៅពេលកក់តុ ហើយសុខាបាលរបស់យើងនឹងត្រូវតាមតម្រូវការរបស់អ្នក។";
            }
        } else {
            return langResponses.default;
        }
    }

    handleQuickAction(action) {
        let message = '';
        switch(action) {
            case 'menu':
                message = this.currentLanguage === 'en' ? 'Tell me about your menu' : 'ប្រាប់ខ្ញុំអំពីម៉ឺនុយរបស់អ្នក';
                break;
            case 'hours':
                message = this.currentLanguage === 'en' ? 'What are your opening hours?' : 'តើម៉ោងបើករបស់អ្នកគឺម៉េច?';
                break;
            case 'location':
                message = this.currentLanguage === 'en' ? 'Where are you located?' : 'តើអ្នកតាំងនៅកន្លែងណា?';
                break;
            case 'reservation':
                message = this.currentLanguage === 'en' ? 'How can I make a reservation?' : 'តើខ្ញុំអាចកក់តុបានយ៉ាងដូចម្តេច?';
                break;
        }
        
        if (message) {
            this.addUserMessage(message);
            this.simulateBotResponse(message);
        }
    }

    getCurrentTime() {
        const now = new Date();
        return now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    scrollToBottom() {
        const messagesContainer = this.container.querySelector('.chat-messages');
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    // Public methods for external control
    open() {
        if (!this.isOpen) {
            this.toggleChat();
        }
    }

    close() {
        if (this.isOpen) {
            this.closeChat();
        }
    }

    sendMessageText(text) {
        if (text && !this.isTyping) {
            this.addUserMessage(text);
            this.simulateBotResponse(text);
        }
    }
}

// Initialize chatbot when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    window.museumChatbot = new MuseumCafeChatbot();
});

// Export for potential module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = MuseumCafeChatbot;
}