# Entity Relationship Diagram — Multi-Sport Facility Booking System

Author: Ouk Puthirith  
Repository: https://github.com/OukPuthirith/sport-booking-system.git  
Milestone: M2 (due end of week 7)

---

## 1. ER Diagram

```mermaid
erDiagram
    User ||--o{ Booking : "makes (1-N)"
    Sport ||--o{ Court : "has (1-N)"
    Court ||--o{ CourtSlot : "has (1-N)"
    CourtSlot ||--o{ Booking : "reserved for (1-N history)"

    User {
        int id PK
        string name
        string email UK
        string passwordHash
        string role "CUSTOMER | STAFF"
    }

    Sport {
        int id PK
        string name UK
        string description
    }

    Court {
        int id PK
        int sportId FK
        string name
        number pricePerSlot
        boolean isActive
    }

    CourtSlot {
        int id PK
        int courtId FK
        string startAt "ISO 8601 UTC"
        string endAt "ISO 8601 UTC"
        string status "AVAILABLE | BOOKED"
    }

    Booking {
        int id PK
        int userId FK
        int courtSlotId FK
        string status "CONFIRMED | CANCELLED"
        string createdAt "ISO 8601 UTC"
    }