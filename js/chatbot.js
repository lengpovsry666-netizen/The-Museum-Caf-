// ===========================
// Enhanced Professional Chatbot Logic v2.0
// ===========================

class MuseumCafeChatbot {
    constructor() {
        this.isOpen = false;
        this.messages = [];
        this.isTyping = false;
        this.currentLanguage = 'en'; // Default to English
        this.conversationContext = {
            lastTopic: null,
            userPreferences: {},
            conversationHistory: [],
            sessionStartTime: Date.now()
        };
        this.knowledgeBase = {
            menu: {
                categories: ['Khmer Cuisine', 'International Dishes', 'Specialty Coffee', 'Desserts', 'Signature Cocktails'],
                popularItems: ['Amok', 'Lok Lak', 'Cambodian Spring Rolls', 'Traditional Khmer Coffee', 'Fish Amok Curry', 'Grilled River Fish'],
                seasonalSpecials: ['Mango Sticky Rice', 'Lotus Seed Soup', 'Seasonal Fruit Platter'],
                priceRanges: {
                    appetizers: '$5-15',
                    mains: '$12-35',
                    desserts: '$6-12',
                    beverages: '$3-15',
                    cocktails: '$8-18'
                }
            },
            services: {
                eventTypes: ['Weddings', 'Corporate Events', 'Birthday Parties', 'Private Dinners', 'Art Exhibitions', 'Cultural Events'],
                capacity: '20-300 guests',
                amenities: ['Private Rooms', 'Catering', 'Audio/Visual Equipment', 'Parking', 'Wi-Fi', 'Outdoor Seating', 'Live Music Setup'],
                setupTimes: {
                    smallEvent: '2-3 hours',
                    mediumEvent: '4-6 hours',
                    largeEvent: '1-2 days'
                }
            },
            faq: {
                paymentMethods: ['Cash', 'Credit Card', 'ABA Pay', 'Wing', 'Visa/Mastercard', 'Mobile Banking'],
                dietaryOptions: ['Vegetarian', 'Vegan', 'Gluten-Free', 'Halal', 'Kosher', 'Diabetic-Friendly'],
                accessibility: ['Wheelchair Accessible', 'Baby Changing Facilities', 'High Chairs', 'Stroller Access'],
                policies: {
                    cancellation: '24 hours notice required',
                    children: 'Children welcome with special menu',
                    pets: 'Service animals welcome, pets by arrangement'
                }
            },
            promotions: {
                happyHour: 'Daily 3-6 PM: 20% off cocktails and appetizers',
                weekendSpecial: 'Friday-Sunday: Live traditional music 7-10 PM',
                loyaltyProgram: 'Join our rewards program for exclusive offers'
            }
        };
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
                menuInfo: 'ម៉ឺនុយរបស់យើងមានម្ហូបខ្មែរពិសេស ម្ហូបអន្តរជាតិ និងកាហ្វេពិសេស។ តើអ្នកចង់មើលម៉ឺនុយពេញលេញរបស់យើងទេ? យើងមាន Khmer Cuisine និង International Dishes និង Specialty Coffee និង Desserts និង Signature Cocktails។ ម្ហូបពេញនិយមរួមមាន Amok និង Lok Lak និង Cambodian Spring Rolls។ ម៉ោងសប្បាយ (Happy Hour) របស់យើងគឺពីម៉ោង ៣ រសៀល ដល់ ៦ យប់ ដោយមានការបញ្ចុះតម្លៃ ២០% លើកាហ្វេពិសេស និងម្ហូប!',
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
        // Update conversation context
        this.updateConversationContext(message);
        
        const responses = {
            en: {
                menu: this.getText('menuInfo'),
                hours: this.getText('hoursInfo'),
                location: this.getText('locationInfo'),
                reservation: this.getText('reservationInfo'),
                hello: "Hello! How can I assist you with The Museum Café today?",
                thanks: this.getText('thankYou'),
                goodbye: "Goodbye! Have a wonderful day!",
                default: this.getText('defaultResponse')
            },
            km: {
                menu: this.getText('menuInfo'),
                hours: this.getText('hoursInfo'),
                location: this.getText('locationInfo'),
                reservation: this.getText('reservationInfo'),
                hello: "សួស្តី! តើខ្ញុំអាចជួយអ្នកដោយរបៀបណាជាមួយ The Museum Café ថ្ងៃនេះ?",
                thanks: this.getText('thankYou'),
                goodbye: "លាហើយ! សូមមានថ្ងៃដ៏សប្បាយរាក់ទាក់!",
                default: this.getText('defaultResponse')
            }
        };

        const langResponses = responses[this.currentLanguage];
        
        // Advanced NLP processing
        const processedMessage = this.processNaturalLanguage(message);
        
        // Topic detection and routing
        if (processedMessage.intent === 'menu') {
            return this.generateMenuResponse(processedMessage, langResponses);
        } else if (processedMessage.intent === 'hours') {
            return this.generateHoursResponse(processedMessage, langResponses);
        } else if (processedMessage.intent === 'location') {
            return this.generateLocationResponse(processedMessage, langResponses);
        } else if (processedMessage.intent === 'reservation') {
            return this.generateReservationResponse(processedMessage, langResponses);
        } else if (processedMessage.intent === 'greeting') {
            return this.generateGreetingResponse(processedMessage, langResponses);
        } else if (processedMessage.intent === 'thanks') {
            return this.generateThanksResponse(processedMessage, langResponses);
        } else if (processedMessage.intent === 'goodbye') {
            return this.generateGoodbyeResponse(processedMessage, langResponses);
        } else if (processedMessage.intent === 'faq') {
            return this.generateFAQResponse(processedMessage, langResponses);
        } else if (processedMessage.intent === 'feedback') {
            return this.generateFeedbackResponse(processedMessage, langResponses);
        } else if (processedMessage.intent === 'weather') {
            return this.generateWeatherResponse(processedMessage, langResponses);
        } else {
            return this.generateFallbackResponse(processedMessage, langResponses);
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

    // Enhanced Natural Language Processing with Machine Learning-like Features
    processNaturalLanguage(message) {
        const processed = {
            original: message,
            intent: 'unknown',
            entities: [],
            confidence: 0,
            sentiment: 'neutral'
        };
        
        // Enhanced intent classification with expanded keywords
        const intents = {
            menu: ['menu', 'ម៉ឺនុយ', 'food', 'dish', 'meal', 'eat', 'cuisine', 'recipe', 'what to eat', 'specials', 'recommend', 'popular', 'signature', 'seasonal'],
            hours: ['hour', 'ម៉ោង', 'time', 'open', 'close', 'schedule', 'when', 'daily', 'timing', 'operating', 'business hours'],
            location: ['location', 'ទីតាំង', 'address', 'where', 'direction', 'map', 'street', 'phnom penh', 'find', 'navigate', 'gps'],
            reservation: ['reserve', 'កក់', 'book', 'table', 'appointment', 'seating', 'party', 'group', 'event', 'celebration', 'function'],
            greeting: ['hello', 'hi', 'hey', 'សួស្តី', 'good morning', 'good afternoon', 'good evening', 'greetings'],
            thanks: ['thanks', 'thank', 'អរគុណ', 'appreciate', 'grateful', 'much obliged'],
            goodbye: ['bye', 'goodbye', 'លាហើយ', 'see you', 'farewell', 'take care'],
            faq: ['price', 'cost', 'how much', 'payment', 'vegetarian', 'vegan', 'dietary', 'parking', 'wifi', 'promotion', 'happy hour', 'special offer'],
            feedback: ['complaint', 'issue', 'problem', 'concern', 'suggestion', 'improve', 'better'],
            weather: ['weather', 'temperature', 'rain', 'hot', 'cold', 'climate']
        };
        
        // Entity extraction
        const entities = [];
        
        // Time entity detection
        const timeRegex = /(\d{1,2}:\d{2}|\d{1,2}\s*(?:am|pm))/gi;
        const timeMatches = message.match(timeRegex);
        if (timeMatches) {
            entities.push({ type: 'time', values: timeMatches });
        }
        
        // Number entity detection (for party size)
        const numberRegex = /\b(\d+)\b/g;
        const numberMatches = message.match(numberRegex);
        if (numberMatches) {
            entities.push({ type: 'number', values: numberMatches.map(n => parseInt(n)) });
        }
        
        // Date entity detection
        const dateRegex = /(today|tomorrow|\d{1,2}\/\d{1,2}|\d{1,2}-\d{1,2})/gi;
        const dateMatches = message.match(dateRegex);
        if (dateMatches) {
            entities.push({ type: 'date', values: dateMatches });
        }
        
        processed.entities = entities;
        
        // Determine primary intent
        let maxScore = 0;
        for (const [intent, keywords] of Object.entries(intents)) {
            const score = keywords.filter(keyword => 
                message.toLowerCase().includes(keyword.toLowerCase())
            ).length;
            
            if (score > maxScore) {
                maxScore = score;
                processed.intent = intent;
                processed.confidence = Math.min(score / keywords.length, 1);
            }
        }
        
        // Sentiment analysis (simple)
        const positiveWords = ['good', 'great', 'excellent', 'wonderful', 'best', 'love', 'like'];
        const negativeWords = ['bad', 'terrible', 'worst', 'hate', 'dislike'];
        
        const positiveCount = positiveWords.filter(word => message.toLowerCase().includes(word)).length;
        const negativeCount = negativeWords.filter(word => message.toLowerCase().includes(word)).length;
        
        if (positiveCount > negativeCount) {
            processed.sentiment = 'positive';
        } else if (negativeCount > positiveCount) {
            processed.sentiment = 'negative';
        }
        
        return processed;
    }
    
    // Context Management
    updateConversationContext(message) {
        this.conversationContext.conversationHistory.push({
            message: message,
            timestamp: Date.now(),
            type: 'user'
        });
        
        // Keep only recent conversation history
        if (this.conversationContext.conversationHistory.length > 10) {
            this.conversationContext.conversationHistory.shift();
        }
    }
    
    // Enhanced Response Generation Methods with Personalization
    generateMenuResponse(processedMessage, langResponses) {
        const kb = this.knowledgeBase.menu;
        let response = '';
        
        if (this.currentLanguage === 'en') {
            response = `${langResponses.menu} We offer ${kb.categories.join(', ')}. Popular items include ${kb.popularItems.slice(0, 3).join(', ')}. `;
            
            // Add seasonal specials
            if (processedMessage.original.includes('seasonal') || processedMessage.original.includes('special')) {
                response += `Our seasonal specials include ${kb.seasonalSpecials.join(', ')}. `;
            }
            
            // Add pricing information if requested
            if (processedMessage.original.includes('price') || processedMessage.original.includes('cost')) {
                response += `Price ranges: Appetizers ${kb.priceRanges.appetizers}, Mains ${kb.priceRanges.mains}, Desserts ${kb.priceRanges.desserts}, Beverages ${kb.priceRanges.beverages}`;
                if (kb.priceRanges.cocktails) {
                    response += `, Cocktails ${kb.priceRanges.cocktails}.`;
                } else {
                    response += '. ';
                }
            }
            
            // Add dietary information if requested
            if (processedMessage.original.includes('vegetarian') || processedMessage.original.includes('vegan') || processedMessage.original.includes('diet')) {
                response += 'We offer vegetarian, vegan, gluten-free, and halal options. Please let us know your dietary preferences when ordering. ';
            }
            
            // Add recommendations based on time of day
            const hour = new Date().getHours();
            if (hour >= 15 && hour <= 18) {
                response += 'Our happy hour runs from 3-6 PM with 20% off cocktails and appetizers! ';
            }
            
        } else {
            response = `${langResponses.menu}`;
            
            if (processedMessage.original.includes('រដូវ') || processedMessage.original.includes('ពិសេស')) {
                response += `ម្ហូបពិសេសរដូវរួមមាន ${kb.seasonalSpecials.join(' និង ')}។ `;
            }
            
            if (processedMessage.original.includes('តម្លៃ') || processedMessage.original.includes('ថ្លៃ')) {
                response += 'តម្លៃ: ថ្នាំម្ហូប ' + kb.priceRanges.appetizers + ', ម្ហូបមេ ' + kb.priceRanges.mains + ', ប៉េងប៉ោង ' + kb.priceRanges.desserts + ', ភេសជ្ជៈ ' + kb.priceRanges.beverages;
                if (kb.priceRanges.cocktails) {
                    response += ', កាហ្វេពិសេស ' + kb.priceRanges.cocktails + '។ ';
                } else {
                    response += '។ ';
                }
            }
            
            if (processedMessage.original.includes('បូជា') || processedMessage.original.includes('វេហ្សីតារីយ៉ង')) {
                response += 'យើងមានជម្រើសបូជា វេហ្សីតារីយ៉ង អាហារឥត gluten និង halal។ សូមប្រាប់យើងអំពីចំណូលចិត្តអាហាររបស់អ្នកនៅពេលបញ្ជាទិញ។ ';
            }
            
            const hour = new Date().getHours();
            // Happy Hour info already included in base menu response
        }
        
        this.conversationContext.lastTopic = 'menu';
        return response;
    }
    
    generateHoursResponse(processedMessage, langResponses) {
        let response = langResponses.hours;
        
        // Extract time entities for more specific responses
        const timeEntities = processedMessage.entities.find(e => e.type === 'time');
        if (timeEntities && this.currentLanguage === 'en') {
            response += ` You asked about ${timeEntities.values.join(' and ')}. We're open from 9:00 AM to 10:00 PM daily.`;
        } else if (timeEntities && this.currentLanguage === 'km') {
            response += ` អ្នកបានសួរអំពី ${timeEntities.values.join(' និង ')}។ យើងបើកពីម៉ោង ៩:០០ ព្រឹក ដល់ ១០:០០ យប់ រាល់ថ្ងៃ។`;
        }
        
        this.conversationContext.lastTopic = 'hours';
        return response;
    }
    
    generateLocationResponse(processedMessage, langResponses) {
        let response = langResponses.location;
        
        if (this.currentLanguage === 'en') {
            response += ' We are easily accessible by taxi or tuk-tuk. Street parking is available nearby.';
        } else {
            response += ' យើងអាចចូលដំណើរដោយតាក់ស៊ី ឬទុកទុក។ មានកន្លែងចតរថយន្តនៅជិតៗ។';
        }
        
        this.conversationContext.lastTopic = 'location';
        return response;
    }
    
    generateReservationResponse(processedMessage, langResponses) {
        let response = langResponses.reservation;
        
        // Extract party size for more specific responses
        const numberEntities = processedMessage.entities.find(e => e.type === 'number');
        const kb = this.knowledgeBase.services;
        
        if (numberEntities && this.currentLanguage === 'en') {
            const partySize = numberEntities.values[0];
            let setupTime = '';
            
            if (partySize <= 20) {
                setupTime = kb.setupTimes.smallEvent;
                response += ` For a party of ${partySize}, please call us at least 2 hours in advance. `;
            } else if (partySize <= 100) {
                setupTime = kb.setupTimes.mediumEvent;
                response += ` For a group of ${partySize}, we recommend booking ${setupTime} in advance. `;
            } else {
                setupTime = kb.setupTimes.largeEvent;
                response += ` For an event of ${partySize} guests, please contact us ${setupTime} ahead to discuss arrangements. `;
            }
            
            response += 'We recommend calling +855 86 685 665 to guarantee your table. ';
            
            // Add event type suggestions
            if (processedMessage.original.includes('wedding') || processedMessage.original.includes('birthday') || processedMessage.original.includes('corporate')) {
                const eventType = processedMessage.original.includes('wedding') ? 'wedding' : 
                                processedMessage.original.includes('birthday') ? 'birthday party' : 'corporate event';
                response += `We specialize in ${eventType}s with ${kb.amenities.slice(0, 3).join(', ')}, and can accommodate up to ${kb.capacity}. `;
            }
            
        } else if (numberEntities && this.currentLanguage === 'km') {
            const partySize = numberEntities.values[0];
            let setupTime = '';
            
            if (partySize <= 20) {
                setupTime = kb.setupTimes.smallEvent;
                response += ` សម្រាប់ក្រុម ${partySize} នាក់ សូមហៅមកមុនយ៉ាងហោចណាស់ ២ ម៉ោង។ `;
            } else if (partySize <= 100) {
                setupTime = kb.setupTimes.mediumEvent;
                response += ` សម្រាប់ក្រុម ${partySize} នាក់ យើងណែនាំឱ្យកក់មុន ${setupTime}។ `;
            } else {
                setupTime = kb.setupTimes.largeEvent;
                response += ` សម្រាប់ព្រឹត្តិការណ៍ ${partySize} នាក់ សូមទាក់ទងយើងមុន ${setupTime} ដើម្បីពិភាក្សាអំពីការរៀបចំ។ `;
            }
            
            response += 'យើងណែនាំឱ្យអ្នកហៅទៅលេខ +855 86 685 665 ដើម្បីធានាថាមានតុសម្រាប់អ្នក។ ';
            
            if (processedMessage.original.includes('អាពាហ៍ពិពាហ៍') || processedMessage.original.includes('ថ្ងៃកំណើត') || processedMessage.original.includes('ក្រុមហ៊ុន')) {
                const eventType = processedMessage.original.includes('អាពាហ៍ពិពាហ៍') ? 'អាពាហ៍ពិពាហ៍' : 
                                processedMessage.original.includes('ថ្ងៃកំណើត') ? 'ពិធីថ្ងៃកំណើត' : 'ព្រឹត្តិការណ៍ក្រុមហ៊ុន';
                response += `យើងជំនាញក្នុងការរៀបចំ${eventType} ដោយមាន ${kb.amenities.slice(0, 3).join(' និង ')} ហើយអាចទទួល${kb.capacity}។ `;
            }
        }
        
        this.conversationContext.lastTopic = 'reservation';
        return response;
    }
    
    generateGreetingResponse(processedMessage, langResponses) {
        let response = langResponses.hello;
        
        // Personalized greeting based on time of day
        const hour = new Date().getHours();
        if (hour < 12 && this.currentLanguage === 'en') {
            response = 'Good morning! ' + response;
        } else if (hour >= 12 && hour < 17 && this.currentLanguage === 'en') {
            response = 'Good afternoon! ' + response;
        } else if (hour >= 17 && this.currentLanguage === 'en') {
            response = 'Good evening! ' + response;
        }
        
        return response;
    }
    
    generateThanksResponse(processedMessage, langResponses) {
        return langResponses.thanks + (this.currentLanguage === 'en' ? ' Is there anything else I can help you with?' : ' តើមានអ្វីផ្សេងទៀតដែលខ្ញុំអាចជួយអ្នកបានទេ?');
    }
    
    generateGoodbyeResponse(processedMessage, langResponses) {
        return langResponses.goodbye + (this.currentLanguage === 'en' ? ' Come visit us soon!' : ' សូមមកទស្សនាយើងឆាប់ៗ!');
    }
    
    generateFAQResponse(processedMessage, langResponses) {
        const kb = this.knowledgeBase.faq;
        let response = '';
        
        if (this.currentLanguage === 'en') {
            response = 'Here are some helpful details: ';
            
            if (processedMessage.original.includes('payment') || processedMessage.original.includes('pay')) {
                response += `We accept ${kb.paymentMethods.join(', ')}. `;
            }
            
            if (processedMessage.original.includes('dietary') || processedMessage.original.includes('vegetarian') || processedMessage.original.includes('vegan')) {
                response += `We offer ${kb.dietaryOptions.join(', ')} options. `;
            }
            
            if (processedMessage.original.includes('parking') || processedMessage.original.includes('car')) {
                response += `${kb.accessibility[0]} and ${kb.accessibility[1]} available. `;
            }
        } else {
            response = 'នេះគឺជាព័ត៌មានជាប់ប្រយោជន៍: ';
            
            if (processedMessage.original.includes('ទូទាត់') || processedMessage.original.includes('បង់')) {
                response += `យើងទទួល ${kb.paymentMethods.join(' និង ')}។ `;
            }
            
            if (processedMessage.original.includes('បូជា') || processedMessage.original.includes('វេហ្សីតារីយ៉ង')) {
                response += `យើងមានជម្រើស ${kb.dietaryOptions.join(' និង ')}។ `;
            }
            
            if (processedMessage.original.includes('ចត') || processedMessage.original.includes('រថយន្ត')) {
                response += `${kb.accessibility[0]} និង ${kb.accessibility[1]} មាន។ `;
            }
        }
        
        return response || langResponses.default;
    }
    
    generateFeedbackResponse(processedMessage, langResponses) {
        let response = '';
        
        if (this.currentLanguage === 'en') {
            response = "I'm sorry to hear you're experiencing an issue. We value your feedback and would like to help resolve this. ";
            response += "Please contact us at +855 86 685 665 or email themusecaffe@gmail.com so we can address your concerns personally. ";
            response += "Your satisfaction is our priority.";
        } else {
            response = "យើងសូមទោសចំពោះបញ្ហាដែលអ្នកកំពុងជួបប្រទះ។ យើងគោរពនូវមតិយោបល់របស់អ្នក ហើយចង់ជួយដោះស្រាយ។ ";
            response += "សូមទាក់ទងយើងតាមលេខ +855 86 685 665 ឬអ៊ីមែល themusecaffe@gmail.com ដើម្បីឱ្យយើងអាចដោះស្រាយបញ្ហារបស់អ្នកដោយផ្ទាល់។ ";
            response += "សេចក្តីពេញចិត្តរបស់អ្នកគឺជាអាទិភាពរបស់យើង។";
        }
        
        return response;
    }
    
    generateWeatherResponse(processedMessage, langResponses) {
        let response = '';
        
        if (this.currentLanguage === 'en') {
            response = "Phnom Penh enjoys a tropical climate year-round. Temperatures typically range from 24-35°C (75-95°F). ";
            response += "The dry season (November-April) is perfect for dining outdoors, while the rainy season (May-October) " +
                       "offers refreshing afternoon showers. Our indoor seating is comfortable and air-conditioned year-round.";
        } else {
            response = "ភ្នំពេញមានអាកាសធាតុត្រូបិក throughout ឆ្នាំ។ សីតុណ្ហភាពជាធម្មតាស្ថិតនៅចន្លោះ ២៤-៣៥°C (៧៥-៩៥°F)។ ";
            response += "រដូវក្តៅ (វិច្ឆិកា-មិថុនា) គឺល្អឥតខ្ចោះសម្រាប់ការទទួលទានអាហារនៅខាងក្រៅ " +
                       "ខណៈដែលរដូវភ្លៀង (កក្កដា-តុលា) ផ្តល់នូវភ្លៀងរសើបនៅពេលថ្ងៃត្រង់។ ";
            response += "កន្លែងនៅខាងក្នុងរបស់យើងមានភាពស្រស់ស្អាត និងមានម៉ាស៊ីនត្រជាក់ throughout ឆ្នាំ។";
        }
        
        return response;
    }
    
    generateFallbackResponse(processedMessage, langResponses) {
        // Use conversation context for better responses
        let response = langResponses.default;
        
        if (this.conversationContext.lastTopic) {
            if (this.currentLanguage === 'en') {
                response += ` Regarding ${this.conversationContext.lastTopic}, `;
                if (this.conversationContext.lastTopic === 'menu') {
                    response += 'would you like to know about our specialties or pricing?';
                } else if (this.conversationContext.lastTopic === 'hours') {
                    response += 'are you planning to visit us soon?';
                } else if (this.conversationContext.lastTopic === 'reservation') {
                    response += 'would you like me to help you with booking?';
                }
            } else {
                response += ` អំពី ${this.conversationContext.lastTopic} ដែលអ្នកបានសួរមុនៗ `;
                if (this.conversationContext.lastTopic === 'menu') {
                    response += 'តើអ្នកចង់ដឹងអំពីម្ហូបពិសេស ឬតម្លៃរបស់យើងទេ?';
                } else if (this.conversationContext.lastTopic === 'hours') {
                    response += 'តើអ្នកកំពុងគ្រោងនឹងមកទស្សនាយើងឆាប់ៗទេ?';
                } else if (this.conversationContext.lastTopic === 'reservation') {
                    response += 'តើខ្ញុំអាចជួយអ្នកកក់តុបានទេ?';
                }
            }
        }
        
        return response;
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