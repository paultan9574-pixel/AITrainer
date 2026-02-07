const http = require('http');
const fs = require('fs');
const path = require('path');

const foodDatabase = JSON.parse(fs.readFileSync('food_database.json', 'utf8')).foods;

function generateMealPlan(calorieTarget, foodDb) {
    const mealPlan = { breakfast: [], lunch: [], dinner: [] };
    const distribution = { breakfast: 0.3, lunch: 0.4, dinner: 0.3 };
    const foodItems = Object.keys(foodDb);
    for (const meal in mealPlan) {
        const mealCalorieTarget = calorieTarget * distribution[meal];
        let currentMealCalories = 0;
        let attempts = 0;
        while (currentMealCalories < mealCalorieTarget && attempts < 100) {
            const randomFood = foodItems[Math.floor(Math.random() * foodItems.length)];
            mealPlan[meal].push(randomFood);
            currentMealCalories += foodDb[randomFood].calories;
            attempts++;
        }
    }
    return mealPlan;
}

function generateWorkoutPlan(goal) {
    const templates = {
        'Weight Loss': ['Cardio Day', 'Full Body Strength', 'Cardio Day', 'Rest Day', 'Full Body Strength', 'Cardio Day', 'Rest Day'],
        'Muscle Gain': ['Upper Body Strength', 'Lower Body Strength', 'Rest Day', 'Upper Body Strength', 'Lower Body Strength', 'Cardio Day', 'Rest Day'],
        'Improve Endurance': ['Long Cardio', 'HIIT Cardio', 'Rest Day', 'Long Cardio', 'Strength Day', 'HIIT Cardio', 'Rest Day']
    };
    const selectedTemplate = templates[goal] || templates['Weight Loss'];
    const fullPlan = [];
    for (let i = 0; i < 30; i++) {
        fullPlan.push({
            day: i + 1,
            workout: selectedTemplate[i % selectedTemplate.length],
        });
    }
    return fullPlan;
}

const server = http.createServer((req, res) => {
    if (req.url === '/api/generate-plan' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => { body += chunk.toString(); });
        req.on('end', () => {
            try {
                const { goal, tdee } = JSON.parse(body);
                const workoutPlan = generateWorkoutPlan(goal);
                const full30DayPlan = workoutPlan.map(dayPlan => ({
                    ...dayPlan,
                    meal_plan: generateMealPlan(tdee, foodDatabase)
                }));
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify(full30DayPlan));
            } catch (e) {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: 'Invalid request' }));
            }
        });
    } else {
        let filePath = path.join(__dirname, 'public', req.url === '/' ? 'index.html' : req.url);
        const extname = String(path.extname(filePath)).toLowerCase();
        const mimeTypes = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
        const contentType = mimeTypes[extname] || 'application/octet-stream';

        fs.readFile(filePath, (error, content) => {
            if (error) {
                res.writeHead(404);
                res.end('File not found');
            } else {
                res.writeHead(200, { 'Content-Type': contentType });
                res.end(content, 'utf-8');
            }
        });
    }
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));