CREATE DATABASE clinic;
USE clinic;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  firebase_uid VARCHAR(128) NOT NULL UNIQUE,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  phone VARCHAR(20),
  role ENUM('admin','doctor','patient') NOT NULL DEFAULT 'patient'
);

CREATE TABLE patients (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL UNIQUE,
  dob DATE,
  history TEXT,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE doctors (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL UNIQUE,
  specialization VARCHAR(100) NOT NULL,
  fee DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE time_slots (
  id INT AUTO_INCREMENT PRIMARY KEY,
  doctor_id INT NOT NULL,
  slot_date DATE NOT NULL,
  start_time TIME NOT NULL,
  UNIQUE (doctor_id, slot_date, start_time),
  FOREIGN KEY (doctor_id) REFERENCES doctors(id)
);

CREATE TABLE appointments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  patient_id INT NOT NULL,
  slot_id INT NOT NULL,
  status ENUM('booked','completed','cancelled') NOT NULL DEFAULT 'booked',
  active_slot INT AS (IF(status='cancelled', NULL, slot_id)) VIRTUAL,
  UNIQUE (active_slot),
  FOREIGN KEY (patient_id) REFERENCES patients(id),
  FOREIGN KEY (slot_id) REFERENCES time_slots(id)
);

CREATE TABLE prescriptions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  appointment_id INT NOT NULL,
  medicine VARCHAR(100) NOT NULL,
  dosage VARCHAR(100) NOT NULL,
  days INT NOT NULL CHECK (days > 0),
  FOREIGN KEY (appointment_id) REFERENCES appointments(id)
);

CREATE TABLE bills (
  id INT AUTO_INCREMENT PRIMARY KEY,
  appointment_id INT NOT NULL UNIQUE,
  amount DECIMAL(10,2) NOT NULL CHECK (amount >= 0),
  status ENUM('unpaid','paid') NOT NULL DEFAULT 'unpaid',
  FOREIGN KEY (appointment_id) REFERENCES appointments(id)
);

SHOW TABLES;