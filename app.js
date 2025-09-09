// TextUp Chat Application
// Main JavaScript file for chat functionality and Firebase integration

class TextUpApp {
    constructor() {
        this.currentUser = null;
        this.currentChatId = null;
        this.currentContact = null;
        this.confirmationResult = null;
        this.typingTimeout = null;
        this.lastTypingTime = 0;
        
        this.init();
    }

    // Initialize the application
    init() {
        this.setupEventListeners();
        this.setupAuthStateListener();
        this.setupDarkModeToggle();
        this.loadInitialState();
    }

    // Setup event listeners for all interactive elements
    setupEventListeners() {
        // Authentication event listeners
        document.getElementById('send-code-btn').addEventListener('click', () => this.sendVerificationCode());
        document.getElementById('verify-code-btn').addEventListener('click', () => this.verifyCode());
        document.getElementById('resend-code-btn').addEventListener('click', () => this.resendCode());
        document.getElementById('save-profile-btn').addEventListener('click', () => this.saveProfile());
        
        // Chat event listeners
        document.getElementById('logout-btn').addEventListener('click', () => this.logout());
        document.getElementById('new-chat-btn').addEventListener('click', () => this.showNewChatModal());
        document.getElementById('start-chat-btn').addEventListener('click', () => this.startNewChat());
        document.getElementById('close-modal-btn').addEventListener('click', () => this.hideNewChatModal());
        document.getElementById('send-btn').addEventListener('click', () => this.sendMessage());
        
        // Message input event listeners
        const messageInput = document.getElementById('message-input');
        messageInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.sendMessage();
            } else {
                this.handleTyping();
            }
        });
        
        // Search functionality
        document.getElementById('search-contacts').addEventListener('input', (e) => this.searchContacts(e.target.value));
        
        // Phone number input formatting
        document.getElementById('phone-number').addEventListener('input', this.formatPhoneNumber);
        
        // Modal click outside to close
        document.getElementById('new-chat-modal').addEventListener('click', (e) => {
            if (e.target.id === 'new-chat-modal') {
                this.hideNewChatModal();
            }
        });
    }

    // Setup Firebase auth state listener
    setupAuthStateListener() {
        firebaseAuth.onAuthStateChanged((user) => {
            if (user) {
                this.currentUser = user;
                this.showChatInterface();
                this.loadUserProfile();
                this.loadContacts();
            } else {
                this.currentUser = null;
                this.showAuthInterface();
            }
        });
    }

    // Setup dark mode toggle functionality
    setupDarkModeToggle() {
        const toggleBtn = document.getElementById('dark-mode-toggle');
        const savedTheme = localStorage.getItem('textup-theme');
        
        if (savedTheme === 'dark') {
            document.body.setAttribute('data-theme', 'dark');
            toggleBtn.textContent = '☀️';
        }
        
        toggleBtn.addEventListener('click', () => {
            const currentTheme = document.body.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            
            document.body.setAttribute('data-theme', newTheme);
            toggleBtn.textContent = newTheme === 'dark' ? '☀️' : '🌙';
            localStorage.setItem('textup-theme', newTheme);
        });
    }

    // Load initial application state
    loadInitialState() {
        this.showLoading(false);
    }

    // Authentication Methods
    async sendVerificationCode() {
        const countryCode = document.getElementById('country-code').value;
        const phoneNumber = document.getElementById('phone-number').value.trim();
        
        if (!phoneNumber) {
            this.showError('Please enter a valid phone number');
            return;
        }
        
        const fullPhoneNumber = countryCode + phoneNumber;
        
        try {
            this.showLoading(true);
            
            // Setup reCAPTCHA verifier
            if (!window.recaptchaVerifier) {
                window.recaptchaVerifier = new firebase.auth.RecaptchaVerifier('recaptcha-container', {
                    'size': 'invisible',
                    'callback': (response) => {
                        console.log('reCAPTCHA solved');
                    }
                });
            }
            
            // Send SMS verification code
            this.confirmationResult = await firebaseAuth.signInWithPhoneNumber(fullPhoneNumber, window.recaptchaVerifier);
            
            // Show OTP input screen
            document.getElementById('phone-auth').classList.add('hidden');
            document.getElementById('otp-auth').classList.remove('hidden');
            document.getElementById('phone-display').textContent = `Code sent to ${fullPhoneNumber}`;
            
            this.showLoading(false);
            this.showError(''); // Clear any previous errors
            
        } catch (error) {
            console.error('Error sending code:', error);
            this.showLoading(false);
            this.showError(this.getErrorMessage(error));
        }
    }

    async verifyCode() {
        const code = document.getElementById('otp-code').value.trim();
        
        if (!code || code.length !== 6) {
            this.showError('Please enter the 6-digit verification code');
            return;
        }
        
        try {
            this.showLoading(true);
            
            // Verify the SMS code
            const result = await this.confirmationResult.confirm(code);
            const user = result.user;
            
            // Check if user profile exists
            const userProfile = await this.getUserProfile(user.uid);
            
            if (!userProfile) {
                // New user - show profile setup
                document.getElementById('otp-auth').classList.add('hidden');
                document.getElementById('profile-setup').classList.remove('hidden');
            } else {
                // Existing user - proceed to chat
                this.currentUser = user;
                this.showChatInterface();
            }
            
            this.showLoading(false);
            this.showError('');
            
        } catch (error) {
            console.error('Error verifying code:', error);
            this.showLoading(false);
            this.showError('Invalid verification code. Please try again.');
        }
    }

    async resendCode() {
        const countryCode = document.getElementById('country-code').value;
        const phoneNumber = document.getElementById('phone-number').value.trim();
        const fullPhoneNumber = countryCode + phoneNumber;
        
        try {
            this.showLoading(true);
            this.confirmationResult = await firebaseAuth.signInWithPhoneNumber(fullPhoneNumber, window.recaptchaVerifier);
            this.showLoading(false);
            this.showError('Code resent successfully');
        } catch (error) {
            console.error('Error resending code:', error);
            this.showLoading(false);
            this.showError('Failed to resend code. Please try again.');
        }
    }

    async saveProfile() {
        const displayName = document.getElementById('display-name').value.trim();
        
        if (!displayName) {
            this.showError('Please enter your name');
            return;
        }
        
        try {
            this.showLoading(true);
            
            // Update Firebase Auth profile
            await this.currentUser.updateProfile({
                displayName: displayName
            });
            
            // Save user profile to database
            await this.saveUserProfile({
                uid: this.currentUser.uid,
                phoneNumber: this.currentUser.phoneNumber,
                displayName: displayName,
                createdAt: firebase.database.ServerValue.TIMESTAMP,
                lastSeen: firebase.database.ServerValue.TIMESTAMP
            });
            
            this.showLoading(false);
            this.showChatInterface();
            
        } catch (error) {
            console.error('Error saving profile:', error);
            this.showLoading(false);
            this.showError('Failed to save profile. Please try again.');
        }
    }

    async logout() {
        try {
            await firebaseAuth.signOut();
            this.currentUser = null;
            this.currentChatId = null;
            this.currentContact = null;
            this.showAuthInterface();
        } catch (error) {
            console.error('Error signing out:', error);
        }
    }

    // Database Methods
    async getUserProfile(uid) {
        try {
            const snapshot = await firebaseDatabase.ref(`users/${uid}`).once('value');
            return snapshot.val();
        } catch (error) {
            console.error('Error getting user profile:', error);
            return null;
        }
    }

    async saveUserProfile(profile) {
        try {
            await firebaseDatabase.ref(`users/${profile.uid}`).set(profile);
        } catch (error) {
            console.error('Error saving user profile:', error);
            throw error;
        }
    }

    async loadUserProfile() {
        if (!this.currentUser) return;
        
        try {
            const profile = await this.getUserProfile(this.currentUser.uid);
            if (profile) {
                // Update last seen
                await firebaseDatabase.ref(`users/${this.currentUser.uid}/lastSeen`).set(firebase.database.ServerValue.TIMESTAMP);
            }
        } catch (error) {
            console.error('Error loading user profile:', error);
        }
    }

    // Chat Methods
    async loadContacts() {
        try {
            // Load all chats where current user is a participant
            const chatsRef = firebaseDatabase.ref('chats').orderByChild(`participants/${this.currentUser.uid}`).equalTo(true);
            
            chatsRef.on('value', (snapshot) => {
                const chats = snapshot.val() || {};
                this.displayContacts(chats);
            });
            
        } catch (error) {
            console.error('Error loading contacts:', error);
        }
    }

    displayContacts(chats) {
        const contactsList = document.getElementById('contacts-list');
        contactsList.innerHTML = '';
        
        if (Object.keys(chats).length === 0) {
            contactsList.innerHTML = '<div class="no-contacts">No chats yet. Start a new conversation!</div>';
            return;
        }
        
        Object.entries(chats).forEach(([chatId, chat]) => {
            const otherUserId = Object.keys(chat.participants).find(uid => uid !== this.currentUser.uid);
            
            if (otherUserId) {
                this.getUserProfile(otherUserId).then(otherUser => {
                    if (otherUser) {
                        const contactElement = this.createContactElement(chatId, otherUser, chat.lastMessage);
                        contactsList.appendChild(contactElement);
                    }
                });
            }
        });
    }

    createContactElement(chatId, contact, lastMessage) {
        const div = document.createElement('div');
        div.className = 'contact-item';
        div.dataset.chatId = chatId;
        div.dataset.contactId = contact.uid;
        
        const avatar = contact.displayName ? contact.displayName.charAt(0).toUpperCase() : '👤';
        const lastMsg = lastMessage ? lastMessage.text : 'Tap to start chatting';
        const time = lastMessage ? this.formatTime(lastMessage.timestamp) : '';
        
        div.innerHTML = `
            <div class="contact-avatar">${avatar}</div>
            <div class="contact-info">
                <h4>${contact.displayName}</h4>
                <p class="contact-last-message">${lastMsg}</p>
            </div>
            <div class="contact-time">${time}</div>
        `;
        
        div.addEventListener('click', () => this.openChat(chatId, contact));
        
        return div;
    }

    async openChat(chatId, contact) {
        this.currentChatId = chatId;
        this.currentContact = contact;
        
        // Update UI
        document.getElementById('active-contact-name').textContent = contact.displayName;
        document.getElementById('active-contact-status').textContent = 'Online'; // You can implement real online status
        document.getElementById('chat-main-header').classList.remove('hidden');
        document.getElementById('message-input-container').classList.remove('hidden');
        
        // Mark contact as active
        document.querySelectorAll('.contact-item').forEach(item => item.classList.remove('active'));
        document.querySelector(`[data-chat-id="${chatId}"]`).classList.add('active');
        
        // Load messages
        this.loadMessages(chatId);
        
        // Clear welcome message
        const welcomeMsg = document.querySelector('.welcome-message');
        if (welcomeMsg) welcomeMsg.style.display = 'none';
    }

    loadMessages(chatId) {
        const messagesContainer = document.getElementById('messages-container');
        messagesContainer.innerHTML = '';
        
        // Listen for new messages
        const messagesRef = firebaseDatabase.ref(`messages/${chatId}`).orderByChild('timestamp');
        
        messagesRef.on('value', (snapshot) => {
            messagesContainer.innerHTML = '';
            const messages = snapshot.val() || {};
            
            Object.entries(messages).forEach(([messageId, message]) => {
                const messageElement = this.createMessageElement(message);
                messagesContainer.appendChild(messageElement);
            });
            
            // Scroll to bottom
            messagesContainer.scrollTop = messagesContainer.scrollHeight;
        });
    }

    createMessageElement(message) {
        const div = document.createElement('div');
        div.className = `message ${message.senderId === this.currentUser.uid ? 'sent' : 'received'}`;
        
        div.innerHTML = `
            <div class="message-content">${this.escapeHtml(message.text)}</div>
            <div class="message-time">${this.formatTime(message.timestamp)}</div>
        `;
        
        return div;
    }

    async sendMessage() {
        const messageInput = document.getElementById('message-input');
        const text = messageInput.value.trim();
        
        if (!text || !this.currentChatId) return;
        
        try {
            const message = {
                text: text,
                senderId: this.currentUser.uid,
                timestamp: firebase.database.ServerValue.TIMESTAMP,
                read: false
            };
            
            // Add message to database
            await firebaseDatabase.ref(`messages/${this.currentChatId}`).push(message);
            
            // Update last message in chat
            await firebaseDatabase.ref(`chats/${this.currentChatId}/lastMessage`).set({
                text: text,
                timestamp: firebase.database.ServerValue.TIMESTAMP,
                senderId: this.currentUser.uid
            });
            
            // Clear input
            messageInput.value = '';
            
        } catch (error) {
            console.error('Error sending message:', error);
            this.showError('Failed to send message');
        }
    }

    // New Chat Methods
    showNewChatModal() {
        document.getElementById('new-chat-modal').classList.remove('hidden');
    }

    hideNewChatModal() {
        document.getElementById('new-chat-modal').classList.add('hidden');
        document.getElementById('new-contact-phone').value = '';
    }

    async startNewChat() {
        const phoneInput = document.getElementById('new-contact-phone');
        const phoneNumber = phoneInput.value.trim();
        
        if (!phoneNumber) {
            this.showError('Please enter a phone number');
            return;
        }
        
        try {
            this.showLoading(true);
            
            // Find user by phone number
            const usersRef = firebaseDatabase.ref('users').orderByChild('phoneNumber').equalTo(phoneNumber);
            const snapshot = await usersRef.once('value');
            const users = snapshot.val();
            
            if (!users) {
                this.showError('User not found. Make sure they have registered with TextUp.');
                this.showLoading(false);
                return;
            }
            
            const otherUserId = Object.keys(users)[0];
            const otherUser = users[otherUserId];
            
            // Create or find existing chat
            const chatId = this.generateChatId(this.currentUser.uid, otherUserId);
            
            // Check if chat already exists
            const chatSnapshot = await firebaseDatabase.ref(`chats/${chatId}`).once('value');
            
            if (!chatSnapshot.exists()) {
                // Create new chat
                await firebaseDatabase.ref(`chats/${chatId}`).set({
                    participants: {
                        [this.currentUser.uid]: true,
                        [otherUserId]: true
                    },
                    createdAt: firebase.database.ServerValue.TIMESTAMP
                });
            }
            
            // Open the chat
            this.openChat(chatId, otherUser);
            this.hideNewChatModal();
            this.showLoading(false);
            
        } catch (error) {
            console.error('Error starting new chat:', error);
            this.showLoading(false);
            this.showError('Failed to start chat');
        }
    }

    // Typing Indicator
    handleTyping() {
        if (!this.currentChatId) return;
        
        const now = Date.now();
        this.lastTypingTime = now;
        
        // Send typing indicator
        firebaseDatabase.ref(`typing/${this.currentChatId}/${this.currentUser.uid}`).set(true);
        
        // Clear typing indicator after 3 seconds
        clearTimeout(this.typingTimeout);
        this.typingTimeout = setTimeout(() => {
            if (Date.now() - this.lastTypingTime >= 3000) {
                firebaseDatabase.ref(`typing/${this.currentChatId}/${this.currentUser.uid}`).remove();
            }
        }, 3000);
    }

    // Search functionality
    searchContacts(query) {
        const contacts = document.querySelectorAll('.contact-item');
        const lowercaseQuery = query.toLowerCase();
        
        contacts.forEach(contact => {
            const name = contact.querySelector('h4').textContent.toLowerCase();
            const message = contact.querySelector('.contact-last-message').textContent.toLowerCase();
            
            if (name.includes(lowercaseQuery) || message.includes(lowercaseQuery)) {
                contact.style.display = 'flex';
            } else {
                contact.style.display = 'none';
            }
        });
    }

    // Utility Methods
    generateChatId(uid1, uid2) {
        return [uid1, uid2].sort().join('_');
    }

    formatPhoneNumber(e) {
        let value = e.target.value.replace(/\D/g, '');
        e.target.value = value;
    }

    formatTime(timestamp) {
        if (!timestamp) return '';
        
        const date = new Date(timestamp);
        const now = new Date();
        const diffTime = Math.abs(now - date);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffDays === 1) {
            return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        } else if (diffDays < 7) {
            return date.toLocaleDateString([], { weekday: 'short' });
        } else {
            return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
        }
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    getErrorMessage(error) {
        switch (error.code) {
            case 'auth/invalid-phone-number':
                return 'Invalid phone number format';
            case 'auth/missing-phone-number':
                return 'Phone number is required';
            case 'auth/quota-exceeded':
                return 'SMS quota exceeded. Please try again later';
            case 'auth/user-disabled':
                return 'This account has been disabled';
            case 'auth/too-many-requests':
                return 'Too many requests. Please try again later';
            default:
                return error.message || 'An error occurred. Please try again';
        }
    }

    showError(message) {
        const errorDiv = document.getElementById('auth-error');
        if (message) {
            errorDiv.textContent = message;
            errorDiv.classList.remove('hidden');
        } else {
            errorDiv.classList.add('hidden');
        }
    }

    showLoading(show) {
        const loadingDiv = document.getElementById('loading');
        if (show) {
            loadingDiv.classList.remove('hidden');
        } else {
            loadingDiv.classList.add('hidden');
        }
    }

    showAuthInterface() {
        document.getElementById('auth-container').classList.remove('hidden');
        document.getElementById('chat-container').classList.add('hidden');
        
        // Reset auth forms
        document.getElementById('phone-auth').classList.remove('hidden');
        document.getElementById('otp-auth').classList.add('hidden');
        document.getElementById('profile-setup').classList.add('hidden');
    }

    showChatInterface() {
        document.getElementById('auth-container').classList.add('hidden');
        document.getElementById('chat-container').classList.remove('hidden');
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.textUpApp = new TextUpApp();
});

// Handle page visibility for online status
document.addEventListener('visibilitychange', () => {
    if (window.textUpApp && window.textUpApp.currentUser) {
        const status = document.hidden ? 'away' : 'online';
        // Update user status in database
        firebaseDatabase.ref(`users/${window.textUpApp.currentUser.uid}/status`).set(status);
    }
});