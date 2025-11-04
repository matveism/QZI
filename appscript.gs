// Google Apps Script for backend integration
// This script should be deployed as a Web App in Google Apps Script

// Configuration
const SPREADSHEET_ID = '2PACX-1vRu_NDAwIksX5Sx2kEWUh-G7OLnpuv84h4fBKVupYZcBUwcRci0Q9Z-V6g6KTTydTo2M7mkqn97NUQT';
const SHEET_NAME = 'Sheet1'; // Adjust if your sheet has a different name

// Web App function to handle requests
function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const action = data.action;
    
    switch(action) {
      case 'updateUser':
        return updateUser(data.userData);
      case 'getUser':
        return getUser(data.userNumber, data.userId);
      case 'getAllUsers':
        return getAllUsers();
      default:
        return createResponse('Invalid action', 400);
    }
  } catch(error) {
    Logger.log('Error in doPost: ' + error.toString());
    return createResponse('Server error: ' + error.toString(), 500);
  }
}

// Handle GET requests (for testing)
function doGet(e) {
  try {
    const action = e.parameter.action;
    
    switch(action) {
      case 'getAllUsers':
        return getAllUsers();
      case 'getUser':
        return getUser(e.parameter.userNumber, e.parameter.userId);
      default:
        return createResponse('QZI API - Use action parameter (getAllUsers, getUser)', 200);
    }
  } catch(error) {
    Logger.log('Error in doGet: ' + error.toString());
    return createResponse('Server error: ' + error.toString(), 500);
  }
}

// Update user data
function updateUser(userData) {
  try {
    const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(SHEET_NAME);
    const data = sheet.getDataRange().getValues();
    
    // Find user row
    let userRow = -1;
    for (let i = 1; i < data.length; i++) {
      if (data[i][0] == userData['User#'] && data[i][1] == userData['UserID']) {
        userRow = i + 1; // +1 because sheets are 1-indexed
        break;
      }
    }
    
    if (userRow === -1) {
      return createResponse('User not found', 404);
    }
    
    // Update user data
    const headers = data[0];
    headers.forEach((header, index) => {
      if (userData[header] !== undefined) {
        sheet.getRange(userRow, index + 1).setValue(userData[header]);
      }
    });
    
    return createResponse('User updated successfully', 200);
    
  } catch(error) {
    Logger.log('Error updating user: ' + error.toString());
    return createResponse('Error updating user: ' + error.toString(), 500);
  }
}

// Get specific user
function getUser(userNumber, userId) {
  try {
    const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(SHEET_NAME);
    const data = sheet.getDataRange().getValues();
    const headers = data[0];
    
    // Find user
    for (let i = 1; i < data.length; i++) {
      if (data[i][0] == userNumber && data[i][1] == userId) {
        const userData = {};
        headers.forEach((header, index) => {
          userData[header] = data[i][index];
        });
        return createResponse(userData, 200);
      }
    }
    
    return createResponse('User not found', 404);
    
  } catch(error) {
    Logger.log('Error getting user: ' + error.toString());
    return createResponse('Error getting user: ' + error.toString(), 500);
  }
}

// Get all users
function getAllUsers() {
  try {
    const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(SHEET_NAME);
    const data = sheet.getDataRange().getValues();
    const headers = data[0];
    const users = [];
    
    for (let i = 1; i < data.length; i++) {
      const userData = {};
      headers.forEach((header, index) => {
        userData[header] = data[i][index];
      });
      users.push(userData);
    }
    
    return createResponse(users, 200);
    
  } catch(error) {
    Logger.log('Error getting all users: ' + error.toString());
    return createResponse('Error getting all users: ' + error.toString(), 500);
  }
}

// Create standardized response
function createResponse(data, statusCode) {
  return ContentService.createTextOutput(JSON.stringify({
    status: statusCode,
    data: data
  }))
  .setMimeType(ContentService.MimeType.JSON);
}

// Helper function to calculate quiz results (can be called from frontend)
function calculateQuizResults(correctAnswers, totalQuestions, currentWorkRate, currentCredits) {
  const percentage = (correctAnswers / totalQuestions) * 100;
  const baseCredit = 2.5;
  const earnedCredits = (baseCredit * 2 / 5) * percentage / 100;
  const finalCredits = Math.round(earnedCredits * 100) / 100;
  
  let newWorkRate = currentWorkRate;
  if (percentage < 100) {
    const penalty = Math.round((baseCredit * percentage / 100) * 10);
    newWorkRate = Math.max(0, currentWorkRate - penalty);
  } else {
    newWorkRate = 100;
  }
  
  const newCreditBalance = Math.round((currentCredits + finalCredits) * 100) / 100;
  
  return {
    percentage: percentage,
    earnedCredits: finalCredits,
    newWorkRate: newWorkRate,
    newCreditBalance: newCreditBalance
  };
}

// Function to add new user (admin function)
function addNewUser(userData) {
  try {
    const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(SHEET_NAME);
    const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
    
    const newRow = [];
    headers.forEach(header => {
      newRow.push(userData[header] || '');
    });
    
    sheet.appendRow(newRow);
    return createResponse('User added successfully', 200);
    
  } catch(error) {
    Logger.log('Error adding user: ' + error.toString());
    return createResponse('Error adding user: ' + error.toString(), 500);
  }
}

// Function to validate user credentials
function validateUser(userNumber, userId) {
  try {
    const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(SHEET_NAME);
    const data = sheet.getDataRange().getValues();
    
    for (let i = 1; i < data.length; i++) {
      if (data[i][0] == userNumber && data[i][1] == userId) {
        return true;
      }
    }
    
    return false;
    
  } catch(error) {
    Logger.log('Error validating user: ' + error.toString());
    return false;
  }
}

// Setup function - run this once to set permissions
function setup() {
  // This function helps set up the necessary permissions
  // Run it once from the Apps Script editor
  const sheet = SpreadsheetApp.openById(SPREADSHEET_ID);
  Logger.log('Setup complete for spreadsheet: ' + sheet.getName());
}