document.addEventListener('DOMContentLoaded', function() {
    // Get references to elements
    const targetGPAInput = document.getElementById('targetGPA');
    const numClassesInput = document.getElementById('numClassesGoal');
    const generateBtn = document.getElementById('generateGoalFields');
    const classFieldsContainer = document.getElementById('classGoalFields');
    const calculateBtn = document.getElementById('calculateGradesBtn');
    const resultsSection = document.getElementById('goalResultsSection');
    const targetGPADisplay = document.getElementById('targetGPADisplay');
    const requiredGradesContainer = document.getElementById('requiredGradesContainer');
    const errorMessages = document.getElementById('goalErrorMessages');
    const errorText = document.getElementById('goalErrorText');
    const numClassesPlus10 = document.getElementById('numClassesPlus10');
    const numClassesPlus05 = document.getElementById('numClassesPlus05');
    const numClassesPlus00 = document.getElementById('numClassesPlus00');
    const additionalNotesInput = document.getElementById('additionalNotes');
    const classesPlus10LeftGoal = document.getElementById('classesPlus10LeftGoal');
    const classesPlus05LeftGoal = document.getElementById('classesPlus05LeftGoal');
    const classesPlus00LeftGoal = document.getElementById('classesPlus00LeftGoal');
    const gpaInfo = document.getElementById('gpaInfo');

    // GPA mapping for letter grades (sorted from highest to lowest)
    const gpaValues = {
        'A+': 4.0, 'A': 4.0, 'A-': 3.7,
        'B+': 3.3, 'B': 3.0, 'B-': 2.7,
        'C+': 2.3, 'C': 2.0, 'C-': 1.7,
        'D+': 1.3, 'D': 1.0, 'D-': 0.7,
        'F': 0.0
    };

    // Letter grades in descending order
    const gradeScale = ['A+', 'A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'C-', 'D+', 'D', 'D-', 'F'];

    // Store field values between generations
    let savedFieldValues = [];

    // Function to save current field values
    function saveFieldValues() {
        savedFieldValues = [];
        const classNameInputs = document.querySelectorAll('.class-name-input-goal');
        const gradeInputs = document.querySelectorAll('.grade-input-goal');
        const boostSelects = document.querySelectorAll('.boost-select-goal');
        const semesterChecks = document.querySelectorAll('.semester-check-goal');

        for (let i = 0; i < boostSelects.length; i++) {
            const className = classNameInputs[i] ? classNameInputs[i].value : '';
            const grade = gradeInputs[i] ? gradeInputs[i].value : '';
            savedFieldValues.push({
                className: className,
                grade: grade,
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
        hideResults();
        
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
                    <input type="text" class="form-control class-name-input-goal" 
                        value="${savedClassName}" placeholder="Enter class name">
                </div>
                <div class="row">
                    <div class="col-md-5 mb-2">
                        <label for="grade-goal-${i}" class="form-label">Letter Grade:</label>
                        <input type="text" class="form-control grade-input-goal" id="grade-goal-${i}" 
                            placeholder="A+, A, B+, etc." maxlength="2" value="${savedGrade}">
                    </div>
                    <div class="col-md-3 mb-2">
                        <label for="boost-goal-${i}" class="form-label">GPA Boost:</label>
                        <select class="form-select boost-select-goal" id="boost-goal-${i}">
                            <option value="0.0" ${savedBoost === '0.0' ? 'selected' : ''}>+0.0</option>
                            <option value="0.5" ${savedBoost === '0.5' ? 'selected' : ''}>+0.5</option>
                            <option value="1.0" ${savedBoost === '1.0' ? 'selected' : ''}>+1.0</option>
                        </select>
                    </div>
                    <div class="col-md-4 mb-2">
                        <div class="form-check mt-4">
                            <input type="checkbox" class="form-check-input semester-check-goal" id="semester-goal-${i}" ${savedSemester ? 'checked' : ''}>
                            <label class="form-check-label" for="semester-goal-${i}">Semester Class</label>
                        </div>
                    </div>
                </div>
            `;
            
            classFieldsContainer.appendChild(classRow);
        }
        
        // Update class count inputs based on generated fields
        updateClassCounts();

        // Add event listeners to boost selects to update counts when changed
        document.querySelectorAll('.boost-select-goal').forEach(select => {
            select.addEventListener('change', updateClassCounts);
        });
    });
    
    // Add event listeners to the Classes Left inputs to allow manual input
    if (classesPlus10LeftGoal) {
        classesPlus10LeftGoal.addEventListener('input', function() {
            // Make sure the value is a non-negative number
            const value = parseInt(this.value);
            if (isNaN(value) || value < 0) {
                this.value = 0;
            }
            // Mark the field as manually edited
            this.setAttribute('data-manual', 'true');
            console.log("Input changed for +1.0 classes:", this.value);
        });
        
        // Add click handler to ensure focus works properly
        classesPlus10LeftGoal.addEventListener('click', function() {
            this.focus();
            this.select();
        });
    }
    
    if (classesPlus05LeftGoal) {
        classesPlus05LeftGoal.addEventListener('input', function() {
            // Make sure the value is a non-negative number
            const value = parseInt(this.value);
            if (isNaN(value) || value < 0) {
                this.value = 0;
            }
            // Mark the field as manually edited
            this.setAttribute('data-manual', 'true');
            console.log("Input changed for +0.5 classes:", this.value);
        });
        
        // Add click handler to ensure focus works properly
        classesPlus05LeftGoal.addEventListener('click', function() {
            this.focus();
            this.select();
        });
    }
    
    if (classesPlus00LeftGoal) {
        classesPlus00LeftGoal.addEventListener('input', function() {
            // Make sure the value is a non-negative number
            const value = parseInt(this.value);
            if (isNaN(value) || value < 0) {
                this.value = 0;
            }
            // Mark the field as manually edited
            this.setAttribute('data-manual', 'true');
            console.log("Input changed for +0.0 classes:", this.value);
        });
        
        // Add click handler to ensure focus works properly
        classesPlus00LeftGoal.addEventListener('click', function() {
            this.focus();
            this.select();
        });
    }
    
    // Update the class count inputs based on the current boost values
    function updateClassCounts() {
        const boostSelects = document.querySelectorAll('.boost-select-goal');
        let plus10Count = 0;
        let plus05Count = 0;
        let plus00Count = 0;
        let plus10Total = 0;
        let plus05Total = 0;
        let plus00Total = 0;
        
        // Count classes by boost type
        boostSelects.forEach(select => {
            const value = select.value;
            if (value === '1.0') plus10Count++;
            else if (value === '0.5') plus05Count++;
            else plus00Count++;
        });
        
        // Set target totals (this could be adjusted based on requirements)
        plus10Total = Math.max(3, Math.ceil(boostSelects.length * 0.25)); // At least 3 or 25% of classes
        plus05Total = Math.max(2, Math.ceil(boostSelects.length * 0.25)); // At least 2 or 25% of classes
        plus00Total = Math.max(1, boostSelects.length - plus10Total - plus05Total); // The rest
        
        // Calculate classes left
        const plus10Left = Math.max(0, plus10Total - plus10Count);
        const plus05Left = Math.max(0, plus05Total - plus05Count);
        const plus00Left = Math.max(0, plus00Total - plus00Count);
        
        // Update the textboxes
        if (numClassesPlus10) numClassesPlus10.value = plus10Count;
        if (numClassesPlus05) numClassesPlus05.value = plus05Count;
        if (numClassesPlus00) numClassesPlus00.value = plus00Count;
        
        // Only update the "classes left" textboxes if they haven't been manually changed
        if (classesPlus10LeftGoal && classesPlus10LeftGoal.getAttribute('data-manual') !== 'true') 
            classesPlus10LeftGoal.value = plus10Left;
        if (classesPlus05LeftGoal && classesPlus05LeftGoal.getAttribute('data-manual') !== 'true') 
            classesPlus05LeftGoal.value = plus05Left;
        if (classesPlus00LeftGoal && classesPlus00LeftGoal.getAttribute('data-manual') !== 'true') 
            classesPlus00LeftGoal.value = plus00Left;
    }

    // Calculate GPA for a set of classes
    function calculateGPA(classes) {
        let totalWeightedPoints = 0;
        let totalCredits = 0;
        
        classes.forEach(cls => {
            totalWeightedPoints += (cls.gpaValue + cls.boost) * cls.credits;
            totalCredits += cls.credits;
        });
        
        return totalCredits > 0 ? totalWeightedPoints / totalCredits : 0;
    }

    // Calculate required grades when button is clicked
    calculateBtn.addEventListener('click', function() {
        const targetGPA = parseFloat(targetGPAInput.value);
        
        if (isNaN(targetGPA) || targetGPA < 0 || targetGPA > 5.0) {
            showError('Please enter a valid target GPA between 0.0 and 5.0.');
            return;
        }
        
        // Get class fields
        const boostSelects = document.querySelectorAll('.boost-select-goal');
        
        // Also get manual inputs from the "classes left" textboxes
        const plus10Left = parseInt(classesPlus10LeftGoal ? classesPlus10LeftGoal.value : 0) || 0;
        const plus05Left = parseInt(classesPlus05LeftGoal ? classesPlus05LeftGoal.value : 0) || 0;
        const plus00Left = parseInt(classesPlus00LeftGoal ? classesPlus00LeftGoal.value : 0) || 0;
        
        // Count existing classes by boost type
        let plus10Count = 0;
        let plus05Count = 0;
        let plus00Count = 0;
        
        boostSelects.forEach(select => {
            const value = select.value;
            if (value === '1.0') plus10Count++;
            else if (value === '0.5') plus05Count++;
            else plus00Count++;
        });
        
        // Add the manually entered "left" classes to get total counts
        const totalPlus10 = plus10Count + plus10Left;
        const totalPlus05 = plus05Count + plus05Left;
        const totalPlus00 = plus00Count + plus00Left;
        
        const totalClasses = totalPlus10 + totalPlus05 + totalPlus00;
        
        if (totalClasses === 0) {
            showError('Please enter at least one class (existing or left to distribute).');
            return;
        }
        
        // Get class names if available
        const classNameInputs = document.querySelectorAll('.class-name-input-goal');
        const gradeInputs = document.querySelectorAll('.grade-input-goal');
        const semesterChecks = document.querySelectorAll('.semester-check-goal');
        
        // Create classes array with specified boosts
        const classes = [];
        let classIndex = 0;
        
        // First add existing classes with their current values
        for (let i = 0; i < boostSelects.length; i++) {
            const className = classNameInputs[i] ? classNameInputs[i].value.trim() : `Class ${i+1}`;
            const gradeInput = gradeInputs[i] ? gradeInputs[i].value.trim().toUpperCase() : 'A';
            const boost = parseFloat(boostSelects[i].value);
            const isSemester = semesterChecks[i] ? semesterChecks[i].checked : false;
            
            // Validate grade if provided
            let grade = 'A';  // Default to A if invalid
            let gpaValue = 4.0;
            
            if (gradeInput && gpaValues.hasOwnProperty(gradeInput)) {
                grade = gradeInput;
                gpaValue = gpaValues[grade];
            }
            
            classes.push({
                name: className,
                boost: boost,
                credits: isSemester ? 0.5 : 1.0,
                grade: grade,
                gradeIndex: gradeScale.indexOf(grade),
                gpaValue: gpaValue
            });
            
            classIndex++;
        }
        
        // Add +1.0 classes that are "left to distribute"
        for (let i = 0; i < plus10Left; i++) {
            classes.push({
                name: `Additional +1.0 Class ${i+1}`,
                boost: 1.0,
                credits: 1.0,  // Default to full credit
                grade: 'A',   // Start with all As
                gradeIndex: 0,
                gpaValue: 4.0
            });
        }
        
        // Add +0.5 classes that are "left to distribute"
        for (let i = 0; i < plus05Left; i++) {
            classes.push({
                name: `Additional +0.5 Class ${i+1}`,
                boost: 0.5,
                credits: 1.0,  // Default to full credit
                grade: 'A',   // Start with all As
                gradeIndex: 0,
                gpaValue: 4.0
            });
        }
        
        // Add +0.0 classes that are "left to distribute"
        for (let i = 0; i < plus00Left; i++) {
            classes.push({
                name: `Additional +0.0 Class ${i+1}`,
                boost: 0.0,
                credits: 1.0,  // Default to full credit
                grade: 'A',   // Start with all As
                gradeIndex: 0,
                gpaValue: 4.0
            });
        }
        
        // Calculate initial GPA (assuming all As)
        let currentGPA = calculateGPA(classes);
        
        // If initial GPA (all As) is less than target, it's impossible to achieve
        if (currentGPA < targetGPA) {
            showError(`It's impossible to achieve a ${targetGPA.toFixed(2)} GPA with these class settings, even with all A grades.`);
            return;
        }
        
        // Lower grades until we find the minimum combination needed
        let foundOptimalGrades = false;
        
        // Prefer lowering grades in non-boosted classes first
        // Sort classes by boost (ascending) so we lower non-boosted classes first
        classes.sort((a, b) => a.boost - b.boost);
        
        // Continue lowering grades until we get close enough to the target GPA
        while (!foundOptimalGrades) {
            let anyAdjustments = false;
            let belowTarget = false;
            
            // First pass: try lowering each class by one grade and check
            for (let i = 0; i < classes.length; i++) {
                // Only try to lower if not already at lowest grade (F)
                if (classes[i].gradeIndex < gradeScale.length - 1) {
                    // Save original values
                    const originalIndex = classes[i].gradeIndex;
                    const originalGrade = classes[i].grade;
                    const originalGpaValue = classes[i].gpaValue;
                    
                    // Lower this grade by one step
                    classes[i].gradeIndex++;
                    classes[i].grade = gradeScale[classes[i].gradeIndex];
                    classes[i].gpaValue = gpaValues[classes[i].grade];
                    
                    // Recalculate GPA
                    currentGPA = calculateGPA(classes);
                    
                    // Check if we've gone below the target
                    if (currentGPA < targetGPA) {
                        // We went too far, revert this change
                        classes[i].gradeIndex = originalIndex;
                        classes[i].grade = originalGrade;
                        classes[i].gpaValue = originalGpaValue;
                        belowTarget = true;
                    } else {
                        // This adjustment was acceptable
                        anyAdjustments = true;
                    }
                }
            }
            
            // If no adjustments were made in this round or we're below target, we're done
            if (!anyAdjustments || belowTarget) {
                foundOptimalGrades = true;
            }
        }
        
        // Sort classes by boost again for display (descending)
        classes.sort((a, b) => b.boost - a.boost);
        
        // Clear previous results and show the results section
        requiredGradesContainer.innerHTML = '';
        resultsSection.classList.remove('d-none');
        
        // Set the target GPA display
        targetGPADisplay.textContent = targetGPA.toFixed(2);
        
        // Generate results for each class
        for (const cls of classes) {
            const classResult = document.createElement('div');
            classResult.className = 'class-result mb-3 p-3 rounded';
            let boostText = '';
            
            switch(cls.boost) {
                case 1.0:
                    classResult.classList.add('boost-10-bg');
                    boostText = '+1.0';
                    break;
                case 0.5:
                    classResult.classList.add('boost-05-bg');
                    boostText = '+0.5';
                    break;
                default:
                    classResult.classList.add('boost-00-bg');
                    boostText = '+0.0';
            }
            
            classResult.innerHTML = `
                <h5 class="mb-2">${cls.name}</h5>
                <div class="row">
                    <div class="col-md-4">
                        <p class="mb-0"><strong>Minimum Grade:</strong> ${cls.grade}</p>
                    </div>
                    <div class="col-md-4">
                        <p class="mb-0"><strong>GPA Boost:</strong> ${boostText}</p>
                    </div>
                    <div class="col-md-4">
                        <p class="mb-0"><strong>Credits:</strong> ${cls.credits === 0.5 ? 'Semester (0.5)' : 'Full Year (1.0)'}</p>
                    </div>
                </div>
            `;
            
            requiredGradesContainer.appendChild(classResult);
        }
        
        // Calculate and display final GPA
        const finalGPA = calculateGPA(classes);
        
        gpaInfo.innerHTML = `
            <p class="mb-0">With these grades, your weighted GPA would be: <strong>${finalGPA.toFixed(2)}</strong></p>
        `;
    });
    
    // Show error message
    function showError(message) {
        errorMessages.classList.remove('d-none');
        errorText.textContent = message;
    }
    
    // Hide error message
    function hideError() {
        errorMessages.classList.add('d-none');
        errorText.textContent = '';
    }
    
    // Show results section
    function showResults() {
        resultsSection.classList.remove('d-none');
    }
    
    // Hide results section
    function hideResults() {
        resultsSection.classList.add('d-none');
    }
});
