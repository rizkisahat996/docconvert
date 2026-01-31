/* eslint-disable @typescript-eslint/no-require-imports */
const https = require('https');
const fs = require('fs');
const path = require('path');

// This script helps you set up and test Groq API

console.log('='.repeat(60));
console.log('GROQ API SETUP AND TEST');
console.log('='.repeat(60));

console.log('\nTo get your FREE Groq API key:');
console.log('1. Visit: https://console.groq.com');
console.log('2. Sign up (no credit card required)');
console.log('3. Go to "API Keys" section');
console.log('4. Click "Create API Key"');
console.log('5. Copy the key (starts with "gsk_")');
console.log('\nGroq Free Tier Limits:');
console.log('- 30 requests per minute');
console.log('- 14,400 requests per day');
console.log('- Completely free, no credit card');
console.log('\n' + '='.repeat(60));

// Check if .env.local exists and has GROQ_API_KEY
const envPath = path.join(__dirname, '.env.local');
let apiKey = null;

if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf-8');
    const match = envContent.match(/GROQ_API_KEY=(.+)/);
    if (match && match[1] && !match[1].includes('your-')) {
        apiKey = match[1].trim();
        console.log('\n✓ Found GROQ_API_KEY in .env.local');
    }
}

if (!apiKey) {
    console.log('\n⚠ No GROQ_API_KEY found in .env.local');
    console.log('\nAfter getting your API key, add it to .env.local:');
    console.log('GROQ_API_KEY=gsk_your_actual_key_here');
    console.log('\nThen run this script again to test it.');
    process.exit(0);
}

// Test the API key
console.log('\nTesting your Groq API key...\n');

const TEST_TEXT = "Artificial intelligence and machine learning are transforming modern technology. These systems can now process vast amounts of data and generate insights that were previously impossible.";

async function testGroq(apiKey) {
    return new Promise((resolve, reject) => {
        const body = JSON.stringify({
            model: "llama-3.3-70b-versatile",
            messages: [
                {
                    role: "user",
                    content: `Summarize this text in one sentence: ${TEST_TEXT}`
                }
            ],
            max_tokens: 50,
            temperature: 0.3
        });

        const options = {
            hostname: 'api.groq.com',
            path: '/openai/v1/chat/completions',
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json',
                'Content-Length': body.length
            }
        };

        const req = https.request(options, (res) => {
            let data = '';

            res.on('data', (chunk) => {
                data += chunk;
            });

            res.on('end', () => {
                if (res.statusCode === 200) {
                    try {
                        const response = JSON.parse(data);
                        if (response.choices && response.choices[0]) {
                            const summary = response.choices[0].message.content;
                            console.log('✅ SUCCESS! Groq API is working!\n');
                            console.log('Test Summary Generated:');
                            console.log('─'.repeat(60));
                            console.log(summary);
                            console.log('─'.repeat(60));
                            console.log('\n✓ Your summarization feature is ready to use!');
                            console.log('✓ Start your Next.js app: npm run dev');
                            resolve(true);
                        } else {
                            console.log('❌ Unexpected response format');
                            console.log('Response:', data);
                            resolve(false);
                        }
                    } catch (e) {
                        console.log('❌ Parse error:', e.message);
                        resolve(false);
                    }
                } else {
                    console.log(`❌ Error: Status ${res.statusCode}`);
                    console.log('Response:', data);

                    if (res.statusCode === 401) {
                        console.log('\nThe API key is invalid. Please check:');
                        console.log('1. The key is copied correctly');
                        console.log('2. The key starts with "gsk_"');
                        console.log('3. The key is not expired');
                    }

                    resolve(false);
                }
            });
        });

        req.on('error', (e) => {
            console.log('❌ Network error:', e.message);
            reject(e);
        });

        req.write(body);
        req.end();
    });
}

testGroq(apiKey).catch(err => {
    console.log('❌ Test failed:', err.message);
    process.exit(1);
});
