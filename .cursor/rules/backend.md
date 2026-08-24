# TaskHero Backend Development Guide

## Overview

This document defines backend development rules and guidelines for the TaskHero project.

The backend is responsible for:

- Authentication
- API development
- Business logic
- Database communication
- Data validation
- API documentation

The goal is to keep the backend simple, readable, maintainable, and easy to extend.

---

# General Development Rules

- Before writing new code, review the existing backend structure.
- Follow existing patterns and naming conventions.
- Do not introduce unnecessary complexity.
- Keep the implementation simple and readable.
- Avoid adding extra layers unless there is a real need.
- Make the smallest possible changes when modifying existing code.

---

# Backend Architecture

The project follows a simple controller-focused architecture.

The main flow is:

Controller
    |
    |
PrismaService
    |
    |
Database


Rules:

- Business logic should be implemented directly inside controllers.
- Controllers should directly use PrismaService for database operations.
- Do not create service files.
- Do not create repository layers.
- Avoid unnecessary abstractions.

Only create additional layers if the complexity of the project requires it.

---

# Authentication

Authentication must use:

- Passport
- Passport JWT Strategy


Authentication requirements:

- Use JWT access token authentication only.
- Do not implement refresh tokens.
- Access token expiration time is 1 day.
- Protected routes must use JWT guards.


Supported authentication features:

## Sign Up

Required fields:

- Name
- Email
- Password


## Sign In

Required fields:

- Email
- Password


The authentication system does not include:

- OTP
- Social login
- Email verification
- Refresh token

---

# Database

The project uses:

- Prisma ORM
- PrismaService


Database access rules:

- Use PrismaService directly inside controllers.
- Keep queries readable and simple.
- Avoid raw SQL unless absolutely necessary.
- Consider relations and ownership rules before database changes.


Main relations:

User:

- Has many Projects


Project:

- Belongs to one User
- Has many Tasks


Task:

- Belongs to one Project


Relationship:

User 1 ---- N Project

Project 1 ---- N Task


---

# Authorization Rules

Users must only access their own data.


Rules:

- A user can only view their own projects.
- A user can only create, update, and delete their own projects.
- A user can only manage tasks inside their own projects.
- A user cannot access another user's projects or tasks.


Never trust IDs received from the client without checking ownership.

---

# DTO and Validation

All incoming requests must use DTOs.

Use:

- class-validator
- class-transformer


Every DTO should include proper validation decorators.


Examples:

- IsString
- IsEmail
- IsNotEmpty
- MinLength
- IsEnum


Validation messages must always be written in Persian.


Example:

```ts
@IsEmail({}, {
  message: 'ایمیل وارد شده معتبر نیست'
})
email: string;