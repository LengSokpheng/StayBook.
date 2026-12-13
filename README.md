# StayBook.com — Full-Stack Booking.com Clone (React + Laravel 13 + MySQL)

## Demo Credentials
- **Admin Dashboard (Full CRUD):** `admin@staybook.com` / `admin12345`
- **Guest Account:** `guest@staybook.com` / `password123`
- **Host Account:** `host@staybook.com` / `password123`

## Quick Start
1. Create MySQL database `booking_clone`.
2. In `backend/`:
   ```bash
   composer install
   cp .env.example .env
   php artisan key:generate
   php artisan migrate:fresh --seed
   ```
3. In `frontend/`:
   ```bash
   npm install
   cp .env.example .env
   ```
4. Run both together from `backend/`:
   ```bash
   composer run dev
   ```
