const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();

app.use(express.json());

function readTxtFiles(dir) {
    let totalWords = 0;
    let totalVowels = 0;
    
    function processFile(filePath) {
        const content = fs.readFileSync(filePath, 'utf8');
        const words = content.split(/\s+/).filter(word => word.length > 0);
        const vowels = (content.match(/[aeiou]/gi) || []).length;
        totalWords += words.length;
        totalVowels += vowels;
    }

    function walkDir(currentPath) {
        const files = fs.readdirSync(currentPath);
        files.forEach(file => {
            const filePath = path.join(currentPath, file);
            const stat = fs.statSync(filePath);
            if (stat.isDirectory()) {
                walkDir(filePath);
            } else if (path.extname(file).toLowerCase() === '.txt') {
                processFile(filePath);
            }
        });
    }

    walkDir(dir);
    return { words: totalWords, vowels: totalVowels };
}

const playersPath = path.join(__dirname, 'players.json');
if (!fs.existsSync(playersPath)) {
    const initialPlayers = [
        { id: 1, name: "Giorgi Mamardashvili", nation: "georgia", position: "Goalkeeper" },
        { id: 2, name: "Thomas Müller", nation: "germany", position: "Forward" },
        { id: 3, name: "Khvicha Kvaratskhelia", nation: "georgia", position: "Forward" }
    ];
    fs.writeFileSync(playersPath, JSON.stringify(initialPlayers, null, 2));
}

app.get('/about', (req, res) => {
    res.json({
        firstName: "John",
        lastName: "Doe",
        hobby: "Programming",
        location: "Tbilisi"
    });
});

app.get('/players', (req, res) => {
    const players = JSON.parse(fs.readFileSync(playersPath, 'utf8'));
    const { nation } = req.query;
    
    if (nation) {
        const filteredPlayers = players.filter(
            player => player.nation.toLowerCase() === nation.toLowerCase()
        );
        res.json(filteredPlayers);
    } else {
        res.json(players);
    }
});

app.post('/players', (req, res) => {
    const players = JSON.parse(fs.readFileSync(playersPath, 'utf8'));
    const newPlayer = req.body;
    
    if (!newPlayer.name || !newPlayer.nation || !newPlayer.position) {
        return res.status(400).json({ error: "Missing required fields" });
    }
    
    const maxId = Math.max(...players.map(p => p.id), 0);
    newPlayer.id = maxId + 1;
    
    players.push(newPlayer);
    fs.writeFileSync(playersPath, JSON.stringify(players, null, 2));
    
    res.status(201).json(newPlayer);
});

app.delete('/players/:id', (req, res) => {
    const players = JSON.parse(fs.readFileSync(playersPath, 'utf8'));
    const id = parseInt(req.params.id);
    
    const index = players.findIndex(p => p.id === id);
    if (index === -1) {
        return res.status(404).json({ error: "Player not found" });
    }
    
    players.splice(index, 1);
    fs.writeFileSync(playersPath, JSON.stringify(players, null, 2));
    
    res.json({ message: "Player deleted successfully" });
});

app.get('/file-stats', (req, res) => {
    const stats = readTxtFiles(__dirname);
    res.json(stats);
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});