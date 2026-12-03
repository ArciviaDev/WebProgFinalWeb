CREATE DATABASE IF NOT EXISTS game_backlog_db;

USE game_backlog_db;

CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS games (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    title VARCHAR(150) NOT NULL,
    genre VARCHAR(100),
    platform VARCHAR(100),
    status VARCHAR(30) DEFAULT 'Backlog',
    FOREIGN KEY (user_id) REFERENCES users(id)
        ON DELETE CASCADE
);