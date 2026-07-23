document.addEventListener('DOMContentLoaded', function() {
    // Get references to elements
    const numClassesInput = document.getElementById('numClasses');
    const generateBtn = document.getElementById('generateFields');
    const classFieldsContainer = document.getElementById('classFields');
    const calculateBtn = document.getElementById('calculateBtn');
    const resultsSection = document.getElementById('resultsSection');
    const unweightedGPAElement = document.getElementById('unweightedGPA');
    const weightedGPAElement = document.getElementById('weightedGPA');
    const errorMessages = document.getElementById('errorMessages');
    const errorText = document.getElementById('errorText');

    // GPA mapping for letter grades
    const gpaValues = {
        'A+': 4.0, 'A': 4.0, 'A-': 3.7,
        'B+': 3.3, 'B': 3.0, 'B-': 2.7,
        'C+': 2.3, 'C': 2.0, 'C-': 1.7,
        'D+': 1.3, 'D': 1.0, 'D-': 0.7,
        'F': 0.0
    };

    // Store field values between generations
    let savedFieldValues = [];

    // Function to save current field values
    function saveFieldValues() {
        savedFieldValues = [];
        const classNameInputs = document.querySelectorAll('.class-name-input');
        const gradeInputs = document.querySelectorAll('.grade-input');
        const boostSelects = document.querySelectorAll('.boost-select');
        const semesterChecks = document.querySelectorAll('.semester-check');

        for (let i = 0; i < gradeInputs.length; i++) {
            savedFieldValues.push({
                className: classNameInputs[i].value,
                grade: gradeInputs[i].value,
                boost: boostSelects[i].value,
                semester: semesterChecks[i].checked
            });
        }
    }

    // Generate input fields based on number of classes
    generateBtn.addEventListener('click', function() {
        const numClasses = parseInt(numClassesInput.value);
        
        if (isNaN(numClasses) || numClasses < 1) {
            showError('Please enter a valid number of classes, at least 1.');
            return;
        }

        // Save current field values if any exist
        saveFieldValues();

        // Clear previous fields and errors
        classFieldsContainer.innerHTML = '';
        hideError();
        
        // Don't hide results if they're being shown
        // Only hide them if the number of classes changes drastically
        const prevNumClasses = savedFieldValues.length;
        if (Math.abs(numClasses - prevNumClasses) > 5) {
            hideResults();
        }
        
        // Generate fields for each class
        for (let i = 1; i <= numClasses; i++) {
            const classRow = document.createElement('div');
            classRow.className = 'class-row mb-3';
            
            // Get saved values for this index if they exist
            const savedValues = (i <= savedFieldValues.length) ? savedFieldValues[i-1] : null;
            const savedClassName = savedValues && savedValues.className ? savedValues.className : `Class ${i}`;
            const savedGrade = savedValues ? savedValues.grade : '';
            const savedBoost = savedValues ? savedValues.boost : '0.0';
            const savedSemester = savedValues ? savedValues.semester : false;
            
            classRow.innerHTML = `
                <div class="d-flex align-items-center mb-2">
                    <input type="text" class="form-control class-name-input" 
                        value="${savedClassName}" placeholder="Enter class name">
                </div>
                <div class="row">
                    <div class="col-md-5 mb-2">
                        <label for="grade-${i}" class="form-label">Letter Grade:</label>
                        <input type="text" class="form-control grade-input" id="grade-${i}" 
                            placeholder="A+, A, B+, etc." maxlength="2" value="${savedGrade}">
                    </div>
                    <div class="col-md-3 mb-2">
                        <label for="boost-${i}" class="form-label">GPA Boost:</label>
                        <select class="form-select boost-select" id="boost-${i}">
                            <option value="0.0" ${savedBoost === '0.0' ? 'selected' : ''}>+0.0</option>
                            <option value="0.5" ${savedBoost === '0.5' ? 'selected' : ''}>+0.5</option>
                            <option value="1.0" ${savedBoost === '1.0' ? 'selected' : ''}>+1.0</option>
                        </select>
                    </div>
                    <div class="col-md-4 mb-2">
                        <div class="form-check mt-4">
                            <input type="checkbox" class="form-check-input semester-check" id="semester-${i}" ${savedSemester ? 'checked' : ''}>
                            <label class="form-check-label" for="semester-${i}">Semester Class</label>
                        </div>
                    </div>
                </div>
            `;
            
            classFieldsContainer.appendChild(classRow);
        }
    });

    // Calculate GPA when button is clicked
    calculateBtn.addEventListener('click', function() {
        // Get all grade inputs, boost selects, and semester checkboxes
        const classNameInputs = document.querySelectorAll('.class-name-input');
        const gradeInputs = document.querySelectorAll('.grade-input');
        const boostSelects = document.querySelectorAll('.boost-select');
        const semesterChecks = document.querySelectorAll('.semester-check');
        
        // Create an array of classes with their values
        const classes = [];
        
        for (let i = 0; i < gradeInputs.length; i++) {
            const className = classNameInputs[i].value.trim();
            const grade = gradeInputs[i].value.trim().toUpperCase();
            const boost = parseFloat(boostSelects[i].value);
            const isSemester = semesterChecks[i].checked;
            
            if (grade === '') {
                showError(`Please enter a grade for ${className || 'Class ' + (i+1)}.`);
                return;
            }
            
            if (!gpaValues.hasOwnProperty(grade)) {
                showError(`Invalid grade "${grade}" for ${className || 'Class ' + (i+1)}. Please enter A+, A, A-, B+, B, B-, C+, C, C-, D+, D, D-, or F.`);
                return;
            }
            
            classes.push({
                name: className,
                grade: grade,
                gpaValue: gpaValues[grade],
                boost: boost,
                credits: isSemester ? 0.5 : 1.0  // Semester = 0.5 credit, Full Year = 1.0 credit
            });
        }
        
        if (classes.length === 0) {
            showError('Please add at least one class.');
            return;
        }
        
        // Calculate GPA
        let totalUnweightedPoints = 0;
        let totalWeightedPoints = 0;
        let totalCredits = 0;
        
        classes.forEach(cls => {
            totalUnweightedPoints += cls.gpaValue * cls.credits;
            totalWeightedPoints += (cls.gpaValue + cls.boost) * cls.credits;
            totalCredits += cls.credits;
        });
        
        const unweightedGPA = totalUnweightedPoints / totalCredits;
        const weightedGPA = totalWeightedPoints / totalCredits;
        
        // Display the results
        unweightedGPAElement.textContent = unweightedGPA.toFixed(2);
        weightedGPAElement.textContent = weightedGPA.toFixed(2);
        showResults();
        hideError();
    });

    // Helper functions for showing/hiding error messages and results
    function showError(message) {
        errorText.textContent = message;
        errorMessages.classList.remove('d-none');
    }

    function hideError() {
        errorMessages.classList.add('d-none');
        errorText.textContent = '';
    }

    function showResults() {
        resultsSection.classList.remove('d-none');
    }

    function hideResults() {
        resultsSection.classList.add('d-none');
    }

    // Add tab transition animation
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', function() {
            // We're adding a class that will be used for animation
            document.body.classList.add('page-transitioning');
            
            // The actual navigation happens normally through the href
        });
    });

    // Initialize with 4 class fields by default
    generateBtn.click();
});
