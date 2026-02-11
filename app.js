// iColleague - Enhanced Virtual Employee Assistant
// Dark Mode with Side Panel, Chat History & Suggestions

// ==========================================
// DOM Elements
// ==========================================
var messagesArea = document.getElementById('messagesArea');
var messageInput = document.getElementById('messageInput');
var sendBtn = document.getElementById('sendBtn');
var welcomeSection = document.getElementById('welcomeSection');
var clearChatBtn = document.getElementById('clearChatBtn');
var chatHistoryBtn = document.getElementById('chatHistoryBtn');
var togglePanelBtn = document.getElementById('togglePanelBtn');
var closePanelBtn = document.getElementById('closePanelBtn');
var sidePanel = document.getElementById('sidePanel');
var mainContent = document.getElementById('mainContent');
var panelOverlay = document.getElementById('panelOverlay');
var quickActionBtns = document.querySelectorAll('.quick-action-btn');
var quickActionItems = document.querySelectorAll('.quick-action-item');
var historyItems = document.querySelectorAll('.panel-item[data-type="history"]');
var searchTags = document.querySelectorAll('.search-tag');
var contactItems = document.querySelectorAll('.contact-item');
var processItems = document.querySelectorAll('.process-item');

// ==========================================
// Storage Keys
// ==========================================
var STORAGE_KEYS = {
    CHAT_HISTORY: 'icolleague_chat_history',
    LAST_SESSION: 'icolleague_last_session',
    SAVED_ITEMS: 'icolleague_saved_items',
    SEARCH_HISTORY: 'icolleague_search_history'
};

// ==========================================
// Data - Responses
// ==========================================
var responses = {
    greeting: 'Hello! How can I assist you today? I am here to help with any questions about colleagues, company processes, or policies.',
    contact: 'Here is the IT team:\n\n* Marcus - IT Support\n* Robert - IT Director\n* Alex - Security Specialist',
    leave: 'Here is the leave process:\n\n1. Submit the leave request form\n2. Get manager approval\n3. HR confirmation\n4. Update your calendar\n\nYou can also check your leave balance on the HR portal!',
    it_help: 'IT Help Desk Services:\n\n* Password reset\n* Hardware issues\n* Software installation\n* Network support\n* Email problems\n\nContact: it-support@company.com\nExtension: 1234',
    policy: 'Company Policies:\n\n* Leave Policy - 20 days/year\n* Remote Work - 2 days/week\n* Training - 5 days/year\n* Health Insurance - Full coverage\n\nWould you like more details on any policy?',
    holidays: 'Upcoming Holidays:\n\n* New Year Day - Jan 1\n* MLK Day - Jan 15\n* Presidents Day - Feb 19\n* Memorial Day - May 28\n* Independence Day - Jul 4\n\nCheck the company calendar for more!',
    default: 'I can help you with:\n\n* Contact Information - Find colleagues\n* Leave Process - Request time off\n* IT Support - Technical issues\n* Policies - Company guidelines\n* Holidays - Upcoming breaks\n\nWhat would you like to know about?'
};

// Suggested questions based on context
var suggestedQuestions = {
    greeting: ['How do I request leave?', 'Who is in IT?', 'What are the company policies?'],
    contact: ['Who is the HR manager?', 'How do I contact IT?', 'Find my team contacts'],
    leave: ['What is my leave balance?', 'How long does approval take?', 'Can I work remotely?'],
    it_help: ['Reset my password', 'Request new equipment', 'Network issues'],
    policy: ['Leave policy details', 'Remote work policy', 'Training opportunities'],
    holidays: ['Holiday schedule', 'Leave request status', 'Team calendar'],
    default: ['Contact HR', 'Leave process', 'IT support', 'Company policies']
};

// ==========================================
// Utility Functions
// ==========================================
function getCurrentTime() {
    var now = new Date();
    return now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
}

function hideWelcome() {
    if (welcomeSection) {
        welcomeSection.style.display = 'none';
    }
}

function formatMessage(text) {
    return text.replace(/\n/g, '<br>');
}

function showNotification(message) {
    alert(message);
}

// ==========================================
// Side Panel Functions
// ==========================================
function openPanel() {
    sidePanel.classList.add('open');
    panelOverlay.classList.add('active');
    mainContent.classList.add('panel-open');
    togglePanelBtn.classList.add('active');
}

function closePanel() {
    sidePanel.classList.remove('open');
    panelOverlay.classList.remove('active');
    mainContent.classList.remove('panel-open');
    togglePanelBtn.classList.remove('active');
}

function togglePanel() {
    if (sidePanel.classList.contains('open')) {
        closePanel();
    } else {
        openPanel();
    }
}

// ==========================================
// Chat History Management
// ==========================================
function saveMessageToHistory(message) {
    var history = JSON.parse(localStorage.getItem(STORAGE_KEYS.CHAT_HISTORY) || '[]');
    history.push(message);
    
    if (history.length > 100) {
        history = history.slice(-100);
    }
    
    localStorage.setItem(STORAGE_KEYS.CHAT_HISTORY, JSON.stringify(history));
}

function loadChatHistory() {
    var history = JSON.parse(localStorage.getItem(STORAGE_KEYS.CHAT_HISTORY) || '[]');
    return history;
}

function getLastSession() {
    var timestamp = localStorage.getItem(STORAGE_KEYS.LAST_SESSION);
    if (!timestamp) return null;
    
    var date = new Date(timestamp);
    return date.toLocaleDateString('en-US', { 
        weekday: 'short', 
        month: 'short', 
        day: 'numeric',
        hour: '2-digit', 
        minute: '2-digit'
    });
}

function clearChatHistory() {
    localStorage.removeItem(STORAGE_KEYS.CHAT_HISTORY);
    localStorage.removeItem(STORAGE_KEYS.LAST_SESSION);
}

// ==========================================
// Message Creation
// ==========================================
function createMessageElement(content, type, suggestions) {
    var messageDiv = document.createElement('div');
    messageDiv.className = 'message ' + type;
    
    var time = getCurrentTime();
    
    if (type === 'bot' && content === 'typing') {
        messageDiv.innerHTML = '<div class="typing-indicator"><span class="typing-dot"></span><span class="typing-dot"></span><span class="typing-dot"></span></div>';
    } else {
        messageDiv.innerHTML = '<div class="message-bubble"><div class="message-content">' + formatMessage(content) + '</div></div><div class="message-time">' + time + '</div>';
        
        if (suggestions && suggestions.length > 0) {
            var suggestionsDiv = document.createElement('div');
            suggestionsDiv.className = 'suggested-questions';
            suggestionsDiv.innerHTML = suggestions.map(function(q) {
                return '<button class="suggested-btn" data-question="' + q + '">' + q + '</button>';
            }).join('');
            messageDiv.appendChild(suggestionsDiv);
        }
    }
    
    return messageDiv;
}

// ==========================================
// Message Handling
// ==========================================
async function addMessage(content, type, save) {
    if (save === undefined) save = true;
    
    if (save) {
        saveMessageToHistory({ content: content, type: type, timestamp: new Date().toISOString() });
    }
    
    var messageElement = createMessageElement(content, type, []);
    messagesArea.appendChild(messageElement);
    messagesArea.scrollTop = messagesArea.scrollHeight;
    
    if (type === 'user') {
        var typingIndicator = createMessageElement('typing', 'bot', []);
        messagesArea.appendChild(typingIndicator);
        messagesArea.scrollTop = messagesArea.scrollHeight;
        
        await simulateBotResponse(content);
    }
}

async function simulateBotResponse(userMessage) {
    var typingIndicator = messagesArea.querySelector('.typing-indicator');
    if (typingIndicator) {
        typingIndicator.remove();
    }
    
    var response = responses.default;
    var context = 'default';
    var message = userMessage.toLowerCase();
    
    if (message.includes('hello') || message.includes('hi') || message.includes('hey') || message.includes('help')) {
        response = responses.greeting;
        context = 'greeting';
    } else if (message.includes('contact') || message.includes('who') || message.includes('hr') || message.includes('find')) {
        response = responses.contact;
        context = 'contact';
    } else if (message.includes('leave') || message.includes('vacation') || message.includes('time off') || message.includes('request')) {
        response = responses.leave;
        context = 'leave';
    } else if (message.includes('it') || message.includes('help') || message.includes('support') || message.includes('password') || message.includes('network')) {
        response = responses.it_help;
        context = 'it_help';
    } else if (message.includes('policy') || message.includes('policies') || message.includes('guidelines')) {
        response = responses.policy;
        context = 'policy';
    } else if (message.includes('holiday') || message.includes('break')) {
        response = responses.holidays;
        context = 'holidays';
    }
    
    var suggestions = suggestedQuestions[context] || suggestedQuestions.default;
    
    await new Promise(function(resolve) { setTimeout(resolve, 800 + Math.random() * 400); });
    
    addBotMessage(response, suggestions);
}

function addBotMessage(content, suggestions) {
    var messageElement = createMessageElement(content, 'bot', suggestions);
    messagesArea.appendChild(messageElement);
    messagesArea.scrollTop = messagesArea.scrollHeight;
    
    messageElement.querySelectorAll('.suggested-btn').forEach(function(btn) {
        btn.addEventListener('click', function() {
            var question = btn.dataset.question;
            hideWelcome();
            addMessage(question, 'user');
        });
    });
}

// ==========================================
// Event Handlers
// ==========================================
function handleSendMessage() {
    var message = messageInput.value.trim();
    if (!message) return;
    
    hideWelcome();
    addMessage(message, 'user');
    messageInput.value = '';
}

function handleClearChat() {
    if (confirm('Are you sure you want to clear all chat history? This cannot be undone.')) {
        messagesArea.innerHTML = '';
        clearChatHistory();
        welcomeSection.style.display = 'block';
        console.log('Chat cleared successfully');
    }
}

function handleChatHistory() {
    var history = loadChatHistory();
    if (history.length === 0) {
        alert('No chat history found.');
        return;
    }
    
    var lastSession = getLastSession();
    var historyText = 'Chat History:\n\n';
    
    var recentMessages = history.slice(-10);
    recentMessages.forEach(function(m, i) {
        historyText += (i + 1) + '. [' + m.type.toUpperCase() + '] ' + m.content.substring(0, 50) + '...\n';
    });
    
    historyText += '\nLast session: ' + (lastSession || 'Unknown');
    alert(historyText);
}

function handleQuickActionPanel(event) {
    var item = event.target.closest('.quick-action-item');
    if (!item) return;
    
    var action = item.dataset.action;
    var query = '';
    
    switch(action) {
        case 'leave':
            query = 'Leave Request Process';
            break;
        case 'colleague':
            query = 'Find a colleague';
            break;
        case 'expense':
            query = 'Expense reimbursement process';
            break;
        case 'it':
            query = 'IT Help Desk';
            break;
        case 'room':
            query = 'Book a meeting room';
            break;
        case 'policies':
            query = 'Company policies';
            break;
    }
    
    closePanel();
    hideWelcome();
    addMessage(query, 'user');
}

function handleHistoryItem(event) {
    var item = event.target.closest('.panel-item');
    if (!item) return;
    
    var query = item.dataset.query;
    closePanel();
    hideWelcome();
    addMessage(query, 'user');
}

function handleSearchTag(event) {
    var tag = event.target.closest('.search-tag');
    if (!tag) return;
    
    var query = tag.dataset.query;
    closePanel();
    hideWelcome();
    addMessage(query, 'user');
}

function handleContactItem(event) {
    var item = event.target.closest('.contact-item');
    if (!item) return;
    
    var name = item.dataset.name;
    var dept = item.dataset.dept;
    closePanel();
    hideWelcome();
    addMessage('Contact ' + name + ' from ' + dept, 'user');
}

function handleProcessItem(event) {
    var item = event.target.closest('.process-item');
    if (!item) return;
    
    var processName = item.querySelector('.process-name').textContent;
    closePanel();
    hideWelcome();
    addMessage('What is the status of my ' + processName + '?', 'user');
}

// Settings handlers
function handleExportChat() {
    var history = loadChatHistory();
    if (history.length === 0) {
        alert('No chat history to export.');
        return;
    }
    
    var exportData = JSON.stringify(history, null, 2);
    var blob = new Blob([exportData], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    
    var a = document.createElement('a');
    a.href = url;
    a.download = 'icolleague-chat-' + new Date().toISOString().split('T')[0] + '.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    closePanel();
    showNotification('Chat exported successfully!');
}

function handleShareChat() {
    var history = loadChatHistory();
    if (history.length === 0) {
        alert('No chat history to share.');
        return;
    }
    
    var chatText = history.slice(-20).map(function(m) {
        return (m.type === 'user' ? 'You: ' : 'Bot: ') + m.content;
    }).join('\n\n');
    
    if (navigator.share) {
        navigator.share({
            title: 'iColleague Chat',
            text: chatText
        });
    } else {
        navigator.clipboard.writeText(chatText).then(function() {
            closePanel();
            showNotification('Chat copied to clipboard!');
        });
    }
}

function handleMuteNotifications() {
    closePanel();
    showNotification('Notifications muted. You will not receive alerts for new messages.');
}

function handleTextSize() {
    var sizes = ['Small', 'Medium', 'Large'];
    var current = localStorage.getItem('icolleague_text_size') || 'Medium';
    var currentIndex = sizes.indexOf(current);
    var nextIndex = (currentIndex + 1) % sizes.length;
    var newSize = sizes[nextIndex];
    
    localStorage.setItem('icolleague_text_size', newSize);
    
    var fontSize = newSize === 'Small' ? '13px' : newSize === 'Large' ? '17px' : '14px';
    document.body.style.fontSize = fontSize;
    
    closePanel();
    showNotification('Text size changed to ' + newSize);
}

// ==========================================
// Event Listeners
// ==========================================
sendBtn.addEventListener('click', handleSendMessage);
clearChatBtn.addEventListener('click', handleClearChat);
chatHistoryBtn.addEventListener('click', handleChatHistory);
togglePanelBtn.addEventListener('click', togglePanel);
closePanelBtn.addEventListener('click', closePanel);
panelOverlay.addEventListener('click', closePanel);

messageInput.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        handleSendMessage();
    }
});

quickActionBtns.forEach(function(btn) {
    btn.addEventListener('click', function(e) {
        var button = e.target.closest('.quick-action-btn');
        if (!button) return;
        
        var query = button.dataset.query;
        hideWelcome();
        addMessage(query, 'user');
    });
});

quickActionItems.forEach(function(item) {
    item.addEventListener('click', handleQuickActionPanel);
});

historyItems.forEach(function(item) {
    item.addEventListener('click', handleHistoryItem);
});

searchTags.forEach(function(tag) {
    tag.addEventListener('click', handleSearchTag);
});

contactItems.forEach(function(item) {
    item.addEventListener('click', handleContactItem);
});

processItems.forEach(function(item) {
    item.addEventListener('click', handleProcessItem);
});

// Settings buttons
document.getElementById('exportChatBtn').addEventListener('click', handleExportChat);
document.getElementById('shareChatBtn').addEventListener('click', handleShareChat);
document.getElementById('muteNotifBtn').addEventListener('click', handleMuteNotifications);
document.getElementById('textSizeBtn').addEventListener('click', handleTextSize);
document.getElementById('viewAllHistoryBtn').addEventListener('click', function() {
    closePanel();
    handleChatHistory();
});
document.getElementById('addSavedBtn').addEventListener('click', function() {
    showNotification('Current chat saved to Saved Items!');
});
document.getElementById('viewAllContactsBtn').addEventListener('click', function() {
    closePanel();
    hideWelcome();
    addMessage('Show me all department contacts', 'user');
});
document.getElementById('clearSearchBtn').addEventListener('click', function() {
    localStorage.removeItem(STORAGE_KEYS.SEARCH_HISTORY);
    closePanel();
    showNotification('Search history cleared!');
});

// ==========================================
// Initialize
// ==========================================
function initializeChat() {
    var history = loadChatHistory();
    
    if (history.length > 0) {
        hideWelcome();
        
        var recentMessages = history.slice(-20);
        recentMessages.forEach(function(msg) {
            var messageElement = createMessageElement(msg.content, msg.type, []);
            messagesArea.appendChild(messageElement);
        });
        
        messagesArea.scrollTop = messagesArea.scrollHeight;
        console.log('Loaded ' + recentMessages.length + ' messages from history');
    }
    
    // Apply saved text size
    var savedSize = localStorage.getItem('icolleague_text_size');
    if (savedSize) {
        var fontSize = savedSize === 'Small' ? '13px' : savedSize === 'Large' ? '17px' : '14px';
        document.body.style.fontSize = fontSize;
    }
}

initializeChat();

console.log('iColleague Assistant loaded successfully - v3.0 with Side Panel');
