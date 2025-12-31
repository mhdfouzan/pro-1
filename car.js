const io = require('socket.io')(3000, {
    cors: { origin: "*" }
});

const players = {};

io.on('connection', (socket) => {
    console.log('New player connected:', socket.id);
    
    // Create new player entry
    players[socket.id] = { x: 500, y: 500, angle: 0, color: '#' + Math.floor(Math.random()*16777215).toString(16) };

    // Send the list of players to the new player
    socket.emit('currentPlayers', players);
    // Tell others a new player joined
    socket.broadcast.emit('newPlayer', { id: socket.id, info: players[socket.id] });

    // When a player moves, update everyone else
    socket.on('playerMovement', (movementData) => {
        if (players[socket.id]) {
            players[socket.id].x = movementData.x;
            players[socket.id].y = movementData.y;
            players[socket.id].angle = movementData.angle;
            socket.broadcast.emit('playerMoved', { id: socket.id, info: players[socket.id] });
        }
    });

    socket.on('disconnect', () => {
        delete players[socket.id];
        io.emit('playerDisconnected', socket.id);
    });
});