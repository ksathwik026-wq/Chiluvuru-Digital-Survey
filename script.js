let currentStep = 1;
const totalSteps = 4;

// Run count update instantly when script executes
updateStoredCount();

function navigateStep(direction) {
    if (direction === 1 && !validateCurrentStep()) {
        return; // Halts navigation if validation check drops an alert
    }

    // Handle hidden visibility states across individual section layouts
    document.getElementById(`section-${currentStep}`).classList.remove('active');
    currentStep += direction;
    document.getElementById(`section-${currentStep}`).classList.add('active');

    // Controls active parameters for Next, Prev, and Submit buttons
    document.getElementById('prevBtn').disabled = (currentStep === 1);
    
    if (currentStep === totalSteps) {
        document.getElementById('nextBtn').classList.add('hidden');
        document.getElementById('submitBtn').classList.remove('hidden');
    } else {
        document.getElementById('nextBtn').classList.remove('hidden');
        document.getElementById('submitBtn').classList.add('hidden');
    }
}

function validateCurrentStep() {
    if (currentStep === 1) {
        const doorNo = document.getElementById('doorNo').value.trim();
        const name = document.getElementById('respondentName').value.trim();
        const age = document.getElementById('respondentAge').value.trim();

        if (!doorNo) { alert('Please enter Household ID / Door Number.'); return false; }
        if (!name) { alert('Please enter the Name of the Respondent.'); return false; }
        if (!age) { alert('Please enter the Age of the Respondent.'); return false; }
    }
    return true;
}

function updateSliderDisplay(val) {
    document.getElementById('hoursDisplay').innerText = val;
}

function getCheckboxValues(name) {
    const checkboxes = document.querySelectorAll(`input[name="${name}"]:checked`);
    let values = [];
    checkboxes.forEach((cb) => values.push(cb.value));
    return values.join(' | ') || 'None';
}

function handleFormSubmit(event) {
    event.preventDefault();

    // Pull selected radios dynamically
    const screenShareOpt = document.querySelector('input[name="screenShareAwareness"]:checked');
    const screenShareVal = screenShareOpt ? screenShareOpt.value : 'Not Aware';

    // Compile active inputs into an isolated data row snapshot
    const surveyRow = {
        doorNo: document.getElementById('doorNo').value,
        name: document.getElementById('respondentName').value,
        age: document.getElementById('respondentAge').value,
        education: document.getElementById('education').value,
        occupation: document.getElementById('occupation').value || 'N/A',
        smartphones: document.getElementById('smartphones').value || '0',
        internetSource: getCheckboxValues('internetSource'),
        screenTime: document.getElementById('screenTime').value,
        appsUsed: getCheckboxValues('appsUsed'),
        upiFrequency: document.getElementById('upiFrequency').value,
        portalAccess: document.getElementById('portalAccess').value,
        welfarePortals: getCheckboxValues('welfarePortals'),
        screenShareAwareness: screenShareVal,
        spamFrequency: document.getElementById('spamFrequency').value,
        safetySteps: getCheckboxValues('safetySteps'),
        timestamp: new Date().toLocaleString()
    };

    // Pull database string array out of LocalStorage layers
    let localData = JSON.parse(localStorage.getItem('csp_surveys')) || [];
    localData.push(surveyRow);
    localStorage.setItem('csp_surveys', JSON.stringify(localData));

    alert('Survey saved successfully to browser memory!');
    
    // Reset active form parameters back to setup state
    document.getElementById('surveyForm').reset();
    updateSliderDisplay(4);
    
    document.getElementById(`section-${currentStep}`).classList.remove('active');
    currentStep = 1;
    document.getElementById(`section-${currentStep}`).classList.add('active');
    
    document.getElementById('prevBtn').disabled = true;
    document.getElementById('nextBtn').classList.remove('hidden');
    document.getElementById('submitBtn').classList.add('hidden');

    updateStoredCount();
}

function updateStoredCount() {
    let localData = JSON.parse(localStorage.getItem('csp_surveys')) || [];
    document.getElementById('survey-count').innerText = `Surveys Stored: ${localData.length}`;
}

function downloadCSV() {
    let localData = JSON.parse(localStorage.getItem('csp_surveys')) || [];
    if (localData.length === 0) {
        alert('No data stored to export yet.');
        return;
    }

    // Set target tracking headers for export configuration
    const headers = [
        'Household ID', 'Name', 'Age', 'Education', 'Occupation', 
        'Smartphones', 'Internet Sources', 'Daily Screen Time', 'Apps Used',
        'UPI Usage', 'Portal Access Method', 'Welfare Portal Awareness',
        'Screen Share Scam Awareness', 'Spam Link Frequency', 'Known Safety Steps', 'Timestamp'
    ];

    let csvContent = headers.join(',') + '\n';

    localData.forEach(row => {
        let values = [
            `"${row.doorNo.replace(/"/g, '""')}"`,
            `"${row.name.replace(/"/g, '""')}"`,
            `"${row.age}"`,
            `"${row.education}"`,
            `"${row.occupation.replace(/"/g, '""')}"`,
            `"${row.smartphones}"`,
            `"${row.internetSource}"`,
            `"${row.screenTime}"`,
            `"${row.appsUsed}"`,
            `"${row.upiFrequency}"`,
            `"${row.portalAccess}"`,
            `"${row.welfarePortals}"`,
            `"${row.screenShareAwareness}"`,
            `"${row.spamFrequency}"`,
            `"${row.safetySteps}"`,
            `"${row.timestamp}"`
        ];
        csvContent += values.join(',') + '\n';
    });

    // Fire automatic internal object generation for download deployment
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', 'Chiluvuru_Digital_Literacy_Survey_Data.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

function clearData() {
    if (confirm('Are you absolutely sure you want to permanently clear all surveys from this device? This cannot be undone.')) {
        localStorage.removeItem('csp_surveys');
        updateStoredCount();
        alert('All stored records dropped.');
    }
}
