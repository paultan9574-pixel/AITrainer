document.addEventListener('DOMContentLoaded', () => {
    const landingPage = document.getElementById('landing-page');
    const startQuizBtn = document.getElementById('start-quiz-btn');
    const quiz = document.getElementById('quiz');
    const dashboard = document.getElementById('dashboard');
    const nextBtn = document.getElementById('nextBtn');

    startQuizBtn.addEventListener('click', () => {
        landingPage.style.display = 'none';
        quiz.style.display = 'block';
    });

    nextBtn.addEventListener('click', () => {
        const selectedGoal = document.querySelector('.option.selected');
        if (!selectedGoal) {
            alert('Please select a goal.');
            return;
        }

        const userProfile = {
            goal: selectedGoal.dataset.value,
            // NOTE: Calorie target is hardcoded for this prototype. A real app would calculate this.
            tdee: 2200, 
        };

        quiz.style.display = 'none';
        dashboard.style.display = 'block';

        fetch('/api/generate-plan', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(userProfile)
        })
        .then(response => response.json())
        .then(plan => {
            populateCalendar(plan);
        })
        .catch(error => {
            console.error('Error fetching plan:', error);
            alert('Could not generate your plan. Please try again.');
        });
    });

    document.querySelectorAll('.option').forEach(option => {
        option.addEventListener('click', () => {
            document.querySelectorAll('.option').forEach(o => o.classList.remove('selected'));
            option.classList.add('selected');
        });
    });

    function populateCalendar(plan) {
        const calendarGrid = document.querySelector('.calendar-grid');
        calendarGrid.innerHTML = '';
        plan.forEach(dayData => {
            const dayElement = document.createElement('div');
            dayElement.classList.add('calendar-day');
            dayElement.innerHTML = `
                <div class="day-number">${dayData.day}</div>
                <div class="workout">${dayData.workout}</div>
                <div class="meal">
                    <p><strong>B:</strong> ${dayData.meal_plan.breakfast.join(', ')}</p>
                    <p><strong>L:</strong> ${dayData.meal_plan.lunch.join(', ')}</p>
                    <p><strong>D:</strong> ${dayData.meal_plan.dinner.join(', ')}</p>
                </div>
            `;
            calendarGrid.appendChild(dayElement);
        });
    }
});