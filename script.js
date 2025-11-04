// Quiz Application JavaScript
let userData = null;
let quizQuestions = [];

// CSV URL for real-time data fetching - Updated to work with CORS
const CSV_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vRu_NDAwIksX5Sx2kEWUh-G7OLnpuv84h4fBKVupYZcBUwcRci0Q9Z-V6g6KTTydTo2M7mkqn97NUQT/pub?output=csv';

// Local fallback CSV
const LOCAL_CSV_URL = 'data.csv';

// Parse CSV data - Improved parsing for complex CSV
function parseCSV(csvText) {
    console.log('Raw CSV:', csvText);
    
    const lines = csvText.trim().split('\r\n');
    const headers = lines[0].split(',');
    const data = [];

    for (let i = 1; i < lines.length; i++) {
        if (lines[i].trim() === '') continue;
        
        const values = [];
        let currentValue = '';
        let inQuotes = false;
        
        // Proper CSV parsing with quote handling
        for (let char of lines[i]) {
            if (char === '"') {
                inQuotes = !inQuotes;
            } else if (char === ',' && !inQuotes) {
                values.push(currentValue.trim());
                currentValue = '';
            } else {
                currentValue += char;
            }
        }
        values.push(currentValue.trim()); // Add last value
        
        const row = {};
        
        headers.forEach((header, index) => {
            let value = values[index] || '';
            // Remove quotes if present
            if (value.startsWith('"') && value.endsWith('"')) {
                value = value.slice(1, -1);
            }
            row[header.trim()] = value.trim();
        });
        
        console.log('Parsed row:', row);
        data.push(row);
    }
    
    console.log('All parsed data:', data);
    return data;
}

// Fetch user data from CSV
async function fetchUserData() {
    try {
        console.log('Fetching CSV from:', CSV_URL);
        const response = await fetch(CSV_URL);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const csvText = await response.text();
        console.log('CSV response:', csvText);
        
        if (!csvText || csvText.trim() === '') {
            throw new Error('Empty CSV response');
        }
        
        const parsedData = parseCSV(csvText);
        console.log('Final parsed data:', parsedData);
        return parsedData;
    } catch (error) {
        console.error('Error fetching user data:', error);
        
        // Try CORS proxy as fallback
        try {
            console.log('Trying CORS proxy...');
            const proxyUrl = `https://cors-anywhere.herokuapp.com/${CSV_URL}`;
            const proxyResponse = await fetch(proxyUrl);
            const csvText = await proxyResponse.text();
            
            if (csvText && !csvText.includes('Temporary Redirect')) {
                const parsedData = parseCSV(csvText);
                console.log('Success with proxy:', parsedData);
                return parsedData;
            }
        } catch (proxyError) {
            console.error('Proxy also failed:', proxyError);
        }
        
        // Try local CSV file as fallback
        try {
            console.log('Trying local CSV file...');
            const localResponse = await fetch(LOCAL_CSV_URL);
            if (localResponse.ok) {
                const csvText = await localResponse.text();
                const parsedData = parseCSV(csvText);
                console.log('Success with local CSV:', parsedData);
                return parsedData;
            }
        } catch (localError) {
            console.error('Local CSV also failed:', localError);
        }
        
        // If all fails, return mock data for testing
        console.log('Using mock data for testing');
        return getMockUserData();
    }
}

// Parse quiz questions from Quiz field
function parseQuizQuestions(quizString) {
    if (!quizString || quizString === '') {
        return getDefaultQuestions();
    }

    const questions = [];
    const questionPairs = quizString.split(',');
    
    questionPairs.forEach(pair => {
        const match = pair.match(/Q\d+\s+(.+?)\s+A\d+\s+(.+)/);
        if (match) {
            questions.push({
                question: match[1].trim(),
                answer: match[2].trim()
            });
        }
    });

    // If no valid questions found, use defaults
    if (questions.length === 0) {
        return getDefaultQuestions();
    }

    // Ensure we have exactly 5 questions
    while (questions.length < 5) {
        questions.push(...getDefaultQuestions().slice(0, 5 - questions.length));
    }

    return questions.slice(0, 5);
}

// Default questions if no quiz data available
function getDefaultQuestions() {
    return [
        { question: "1 + 1", answer: "2" },
        { question: "5 + 5", answer: "10" },
        { question: "10 - 3", answer: "7" },
        { question: "4 Ã— 2", answer: "8" },
        { question: "15 Ã· 3", answer: "5" }
    ];
}

// Mock user data for testing when CSV fails
function getMockUserData() {
    return [
        {
            "User#": "274090",
            "UserID": "R_e74juz",
            "WorkRate": "100",
            "CreditBal": "0",
            "Quiz": "Q1 1+1 A1 2,Q2 5+5 A2 10",
            "CashoutName": "Amazon UK",
            "CashoutAmount": "10",
            "CashoutWorkRate": "80",
            "CashoutRewardINFO": "id1234"
        },
        {
            "User#": "123456",
            "UserID": "test_user",
            "WorkRate": "85",
            "CreditBal": "2.5",
            "Quiz": "Q1 2+2 A1 4,Q2 3+3 A2 6",
            "CashoutName": "PayPal",
            "CashoutAmount": "5",
            "CashoutWorkRate": "90",
            "CashoutRewardINFO": "paypal123"
        }
    ];
}

// Handle login form submission
document.getElementById('loginForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const userNumber = document.getElementById('userNumber').value.trim();
    const userId = document.getElementById('userId').value.trim();
    
    if (!userNumber || !userId) {
        showMessage('Please enter both User # and User ID', 'error');
        return;
    }

    // Show loading
    document.getElementById('loginLoading').style.display = 'block';

    try {
        const allUsers = await fetchUserData();
        if (!allUsers) {
            document.getElementById('loginLoading').style.display = 'none';
            return;
        }

        // Debug logging
        console.log('Looking for User#:', userNumber, 'UserID:', userId);
        console.log('Available users:', allUsers);
        
        // Find user by User# and UserID - try multiple matching approaches
        userData = allUsers.find(user => {
            const userMatch = user['User#'] === userNumber || 
                            user['User#'] === userNumber.toString() ||
                            String(user['User#']).trim() === String(userNumber).trim();
            const idMatch = user['UserID'] === userId || 
                          String(user['UserID']).trim() === String(userId).trim();
            
            console.log('Checking user:', user, 'User# match:', userMatch, 'UserID match:', idMatch);
            return userMatch && idMatch;
        });

        console.log('Found user:', userData);

        if (!userData) {
            showMessage('User not found. Please check your credentials.', 'error');
            console.error('User not found. Available User#s:', allUsers.map(u => u['User#']));
            console.error('Available UserIDs:', allUsers.map(u => u['UserID']));
            document.getElementById('loginLoading').style.display = 'none';
            return;
        }

        // Parse quiz questions
        quizQuestions = parseQuizQuestions(userData['Quiz']);

        // Display user dashboard
        displayUserDashboard();
        
        // Hide login, show quiz section
        document.getElementById('loginSection').classList.add('hidden');
        document.getElementById('quizSection').classList.remove('hidden');
        document.getElementById('cashoutSection').classList.remove('hidden');

        document.getElementById('loginLoading').style.display = 'none';

    } catch (error) {
        console.error('Login error:', error);
        showMessage('Login failed. Please try again.', 'error');
        document.getElementById('loginLoading').style.display = 'none';
    }
});

// Display user dashboard
function displayUserDashboard() {
    document.getElementById('displayUserId').textContent = userData['UserID'];
    document.getElementById('displayUserNumber').textContent = userData['User#'];
    document.getElementById('displayWorkRate').textContent = userData['WorkRate'] || '100';
    document.getElementById('displayCreditBal').textContent = userData['CreditBal'] || '0';

    // Display quiz questions
    displayQuizQuestions();
    
    // Display cashout options
    displayCashoutOptions();
}

// Display quiz questions
function displayQuizQuestions() {
    const container = document.getElementById('quizContainer');
    container.innerHTML = '';

    quizQuestions.forEach((q, index) => {
        const questionCard = document.createElement('div');
        questionCard.className = 'question-card';
        questionCard.innerHTML = `
            <h3>Question ${index + 1}: ${q.question}</h3>
            <input type="text" id="answer${index}" placeholder="Enter your answer" required>
        `;
        container.appendChild(questionCard);
    });
}

// Display cashout options
function displayCashoutOptions() {
    const container = document.getElementById('cashoutContainer');
    container.innerHTML = '';

    if (!userData['CashoutName'] || userData['CashoutName'] === '') {
        container.innerHTML = '<p>No cashout options available for this user.</p>';
        return;
    }

    const currentWorkRate = parseInt(userData['WorkRate']) || 100;
    const requiredWorkRate = parseInt(userData['CashoutWorkRate']) || 100;

    const cashoutItem = document.createElement('div');
    cashoutItem.className = 'cashout-item';
    
    const isAvailable = currentWorkRate >= requiredWorkRate;
    const statusClass = isAvailable ? 'status-available' : 'status-unavailable';
    const statusText = isAvailable ? 'Available' : 'Not Available';

    cashoutItem.innerHTML = `
        <h4>${userData['CashoutName']}</h4>
        <p><strong>Amount:</strong> ${userData['CashoutAmount']} credits</p>
        <p><strong>Required WorkRate:</strong> ${requiredWorkRate}%</p>
        <p><strong>Your WorkRate:</strong> ${currentWorkRate}%</p>
        <p><strong>Reward Info:</strong> ${userData['CashoutRewardINFO']}</p>
        <span class="cashout-status ${statusClass}">${statusText}</span>
    `;

    container.appendChild(cashoutItem);
}

// Handle quiz submission
document.getElementById('submitQuiz').addEventListener('click', function() {
    calculateQuizResults();
});

// Calculate quiz results
function calculateQuizResults() {
    let correctAnswers = 0;
    const userAnswers = [];

    // Check each answer
    quizQuestions.forEach((q, index) => {
        const userAnswer = document.getElementById(`answer${index}`).value.trim();
        userAnswers.push(userAnswer);
        
        if (userAnswer.toLowerCase() === q.answer.toLowerCase()) {
            correctAnswers++;
        }
    });

    const percentage = (correctAnswers / quizQuestions.length) * 100;
    const baseCredit = 2.5;
    const earnedCredits = (baseCredit * 2 / 5) * percentage / 100; // 2.5 x 2 out of 5 = 40%, then apply percentage
    const finalCredits = Math.round(earnedCredits * 100) / 100; // Round to 2 decimal places

    // Calculate new WorkRate
    const currentWorkRate = parseInt(userData['WorkRate']) || 100;
    let newWorkRate = currentWorkRate;

    if (percentage < 100) {
        // Apply penalty: 2.5 x percentage/100 x 10 = penalty
        const penalty = Math.round((baseCredit * percentage / 100) * 10);
        newWorkRate = Math.max(0, currentWorkRate - penalty);
    } else {
        // Perfect score gives 100% workrate
        newWorkRate = 100;
    }

    // Update credit balance
    const currentCredits = parseFloat(userData['CreditBal']) || 0;
    const newCreditBalance = Math.round((currentCredits + finalCredits) * 100) / 100;

    // Display results
    displayResults(correctAnswers, percentage, finalCredits, currentWorkRate, newWorkRate, newCreditBalance, userAnswers);

    // Update userData with new values
    userData['WorkRate'] = newWorkRate.toString();
    userData['CreditBal'] = newCreditBalance.toString();
}

// Display quiz results
function displayResults(correctAnswers, percentage, earnedCredits, oldWorkRate, newWorkRate, newCreditBalance, userAnswers) {
    const resultsDiv = document.getElementById('quizResults');
    const resultsContent = document.getElementById('resultsContent');

    let resultsHTML = `
        <div class="success-message">
            <h4>Quiz Completed!</h4>
            <p><strong>Correct Answers:</strong> ${correctAnswers} out of ${quizQuestions.length}</p>
            <p><strong>Score:</strong> ${percentage.toFixed(1)}%</p>
            <p><strong>Credits Earned:</strong> ${earnedCredits.toFixed(2)}</p>
            <p><strong>WorkRate Change:</strong> ${oldWorkRate}% â†’ ${newWorkRate}%</p>
            <p><strong>New Credit Balance:</strong> ${newCreditBalance.toFixed(2)}</p>
        </div>
        <h4>Answer Review:</h4>
    `;

    quizQuestions.forEach((q, index) => {
        const isCorrect = userAnswers[index].toLowerCase() === q.answer.toLowerCase();
        const statusIcon = isCorrect ? 'âœ“' : 'âœ—';
        const statusClass = isCorrect ? 'success-message' : 'error-message';
        
        resultsHTML += `
            <div class="${statusClass}" style="margin: 10px 0; padding: 10px;">
                <strong>Q${index + 1}: ${q.question}</strong><br>
                Your Answer: ${userAnswers[index] || '(No answer)'} ${statusIcon}<br>
                Correct Answer: ${q.answer}
            </div>
        `;
    });

    resultsContent.innerHTML = resultsHTML;
    resultsDiv.classList.remove('hidden');

    // Update display
    document.getElementById('displayWorkRate').textContent = newWorkRate;
    document.getElementById('displayCreditBal').textContent = newCreditBalance;

    // Refresh cashout options
    displayCashoutOptions();

    // Scroll to results
    resultsDiv.scrollIntoView({ behavior: 'smooth' });
}

// Show message function
function showMessage(message, type) {
    // Create message element
    const messageDiv = document.createElement('div');
    messageDiv.className = type === 'error' ? 'error-message' : 'success-message';
    messageDiv.textContent = message;
    messageDiv.style.position = 'fixed';
    messageDiv.style.top = '20px';
    messageDiv.style.right = '20px';
    messageDiv.style.zIndex = '1000';
    messageDiv.style.maxWidth = '400px';

    document.body.appendChild(messageDiv);

    // Remove after 5 seconds
    setTimeout(() => {
        if (messageDiv.parentNode) {
            messageDiv.parentNode.removeChild(messageDiv);
        }
    }, 5000);
}

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    // Focus on first input field
    document.getElementById('userNumber').focus();
    
    // Pre-fill test data for easier testing
    console.log('Application loaded. Test credentials available:');
    console.log('User#: 274090');
    console.log('UserID: R_e74juz');
});
</script>
