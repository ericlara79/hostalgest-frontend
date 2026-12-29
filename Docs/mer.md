# Modelo Entidad-Relación (MER) — HostalGest

```mermaid
erDiagram
    USERS {
        int id PK
        string nombre
        string email UK
        string password
        string rol "admin | recepcion"
        boolean activo
        timestamp created_at
        timestamp updated_at
    }

    HABITACIONES {
        int id PK
        string numero UK
        string tipo
        string descripcion
        decimal tarifa_noche
        decimal tarifa_hora
        string estado "disponible|ocupada|reservada|limpieza|mantenimiento"
        timestamp created_at
        timestamp updated_at
    }

    HUESPEDES {
        int id PK
        string nombre
        string documento UK
        string telefono
        string email
        timestamp created_at
        timestamp updated_at
    }

    RESERVAS {
        int id PK
        string codigo UK
        int huesped_id FK
        int habitacion_id FK
        int user_id FK "nullable (mostrador)"
        datetime fecha_inicio
        datetime fecha_fin
        string tipo_tarifa "noche | hora"
        decimal total
        string estado "pendiente|confirmada|en_curso|finalizada|cancelada"
        string origen "web | mostrador"
        timestamp created_at
        timestamp updated_at
    }

    MOVIMIENTOS_CAJA {
        int id PK
        string tipo "ingreso | gasto"
        decimal monto
        string descripcion
        date fecha
        int reserva_id FK "nullable"
        int user_id FK
        timestamp created_at
        timestamp updated_at
    }

    USERS ||--o{ RESERVAS : "crea (mostrador)"
    USERS ||--o{ MOVIMIENTOS_CAJA : "registra"
    HUESPEDES ||--o{ RESERVAS : "realiza"
    HABITACIONES ||--o{ RESERVAS : "es reservada"
    RESERVAS ||--o{ MOVIMIENTOS_CAJA : "genera"