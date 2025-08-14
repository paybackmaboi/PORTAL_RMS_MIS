// Stable logging configuration to prevent terminal flickering
const logger = {
    info: (message, ...args) => {
        // Only log important info messages
        if (message.includes('server') || 
            message.includes('database') || 
            message.includes('error') ||
            message.includes('approved') ||
            message.includes('rejected')) {
            console.log(`[INFO] ${message}`, ...args);
        }
    },
    error: (message, ...args) => {
        console.error(`[ERROR] ${message}`, ...args);
    },
    success: (message, ...args) => {
        // Only log important success messages
        if (message.includes('connected') || 
            message.includes('initialized') || 
            message.includes('started')) {
            console.log(`[SUCCESS] ${message}`, ...args);
        }
    },
    warn: (message, ...args) => {
        console.warn(`[WARN] ${message}`, ...args);
    },
    debug: (message, ...args) => {
        // Debug messages are completely silent
    }
};

module.exports = { logger };