# QZI Quiz System

A comprehensive quiz application with real-time data fetching, credit calculations, and workrate tracking.

## Features

### Core Functionality
- **User Login System**: Secure authentication using User# and UserID
- **Real-time Data Fetching**: Pulls user data directly from Google Sheets CSV
- **Quiz System**: 5-question quiz with customizable questions from database
- **Credit Calculation**: Automatic credit earning based on quiz performance
- **WorkRate Tracking**: Dynamic workrate updates with penalty system
- **Cashout System**: Reward system with workrate requirements

### Calculation Logic
- **Base Credit**: 2.5 credits per quiz
- **Credit Formula**: `2.5 × 2 out of 5 × (correct_percentage ÷ 100)`
- **WorkRate Penalty**: `2.5 × (percentage ÷ 100) × 10` for incomplete scores
- **Perfect Score**: 100% WorkRate restoration

### UI/UX Features
- **Old-style Retro Design**: Classic aesthetic with modern functionality
- **Oval-shaped Navigation**: Centered, unique navbar design
- **QZI Branding**: Consistent branding throughout
- **Responsive Design**: Works on all device sizes
- **Real-time Updates**: Instant feedback and results display

## File Structure

```
├── index.html          # Main application interface
├── style.css           # Retro styling and responsive design
├── script.js           # Frontend logic and calculations
├── appscript.gs        # Google Apps Script backend
├── README.md           # This documentation
└── todo.md            # Development tracking
```

## Setup Instructions

### 1. Google Sheets Setup
1. Create a Google Sheet with the following columns:
   - `User#`, `UserID`, `WorkRate`, `CreditBal`, `Quiz`
   - `CashoutName`, `CashoutAmount`, `CashoutWorkRate`, `CashoutRewardINFO`

2. Publish the sheet as CSV:
   - File → Share → Publish to web
   - Select "Sheet1" and "Comma-separated values (.csv)"
   - Copy the published URL

3. Update the CSV URL in `script.js`:
   ```javascript
   const CSV_URL = 'your-published-csv-url';
   ```

### 2. Google Apps Script Setup
1. Open Google Apps Script (script.google.com)
2. Create a new project
3. Copy the contents of `appscript.gs`
4. Update the `SPREADSHEET_ID` in the script
5. Deploy as Web App:
   - Deploy → New Deployment
   - Type: Web App
   - Execute as: Me
   - Who has access: Anyone
   - Copy the Web App URL

### 3. Frontend Setup
1. Host the HTML, CSS, and JS files on a web server
2. Update the Google Apps Script URL in the frontend (if using backend integration)
3. Ensure CORS is properly configured if needed

## Data Format

### Quiz Format
The Quiz column should contain questions in this format:
```
Q1 1+1 A1 2,Q2 5+5 A2 10,Q3 10-3 A3 7,Q4 4x2 A4 8,Q5 15÷3 A5 5
```

### Sample User Data
| User# | UserID | WorkRate | CreditBal | Quiz | CashoutName | CashoutAmount | CashoutWorkRate | CashoutRewardINFO |
|-------|--------|----------|-----------|------|-------------|---------------|-----------------|-------------------|
| 274090 | R_e74juz | 100 | 0 | "Q1 1+1 A1 2,Q2 5+5 A2 10" | Amazon UK | 10 | 80 | id1234 |

## Usage Examples

### User Login
1. Enter User# (e.g., 274090)
2. Enter UserID (e.g., R_e74juz)
3. Click Login

### Taking Quiz
1. Answer all 5 questions
2. Click Submit Quiz
3. View results and earned credits
4. WorkRate automatically updated

### Cashout System
- View available rewards based on current WorkRate
- Check requirements and reward information
- Status shows Available/Not Available

## API Integration

### Frontend-Only Mode
The application works in frontend-only mode using the published CSV URL.

### Backend Integration
For full CRUD operations, integrate with Google Apps Script:
- User data updates
- Real-time synchronization
- Admin functionality

## Customization

### Styling
- Modify `style.css` for visual changes
- Colors: Primary gradients, card designs, button styles
- Layout: Grid systems, responsive breakpoints

### Logic
- Update calculation formulas in `script.js`
- Modify quiz parsing for different question formats
- Adjust credit rates and workrate penalties

### Backend
- Extend `appscript.gs` for additional functionality
- Add new API endpoints
- Implement user management features

## Security Notes

- CSV URL should be publicly accessible for frontend-only mode
- Google Apps Script should be properly secured for backend mode
- Consider implementing additional authentication for production use

## Browser Compatibility

- Chrome (Recommended)
- Firefox
- Safari
- Edge
- Mobile browsers (iOS Safari, Chrome Mobile)

## Support

For issues and questions:
1. Check the console for JavaScript errors
2. Verify CSV URL accessibility
3. Ensure Google Apps Script deployment is correct
4. Validate data format in Google Sheets

## Future Enhancements

- User registration system
- Admin dashboard
- Advanced quiz formats
- Multiple reward categories
- Analytics and reporting
- Export functionality