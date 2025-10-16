# NewsFlow - Professional Newspaper Management System

A comprehensive, modern newspaper management system built with Spring Boot and React, designed for efficient management of newspaper subscriptions, customer relationships, hawker assignments, and billing operations.

## 🚀 Features

### Core Functionality
- **Customer Management**: Complete customer registration and profile management
- **Hawker Management**: Delivery personnel assignment and route management  
- **Newspaper Management**: Publication management with pricing and subscription tracking
- **Subscription Management**: Customer-newspaper subscription relationships
- **Billing & Payments**: Automated bill generation and payment tracking
- **Dashboard Analytics**: Real-time statistics and revenue insights

### Technical Features
- **Modern UI/UX**: Professional React frontend with responsive design
- **REST API**: Comprehensive Spring Boot backend with Oracle database
- **Real-time Data**: Live updates and real-time statistics
- **Professional Architecture**: Clean, maintainable, and scalable codebase
- **Error Handling**: Comprehensive error management and user feedback

## 🛠️ Tech Stack

### Backend
- **Java 17** - Modern Java development
- **Spring Boot 3.1.4** - Enterprise-grade framework
- **Spring Data JPA** - Database abstraction layer
- **Oracle Database** - Enterprise database solution
- **Maven** - Dependency management and build tool

### Frontend  
- **React 18** - Modern frontend framework
- **TailwindCSS** - Utility-first CSS framework
- **Framer Motion** - Smooth animations and transitions
- **Axios** - HTTP client for API communication
- **React Router** - Client-side routing
- **Recharts** - Data visualization and charts

## 📋 Prerequisites

- **Java 17+** - Required for Spring Boot backend
- **Node.js 16+** - Required for React frontend
- **Oracle Database XE** - Database server
- **Maven 3.6+** - Build tool for backend

## 🚀 Quick Start

### 1. Database Setup
```sql
-- Connect as SYSTEM user and create application user
CREATE USER newspaper_app IDENTIFIED BY newspaper123;
GRANT CREATE SESSION TO newspaper_app;
GRANT CREATE TABLE TO newspaper_app;
GRANT CREATE SEQUENCE TO newspaper_app;
GRANT UNLIMITED TABLESPACE TO newspaper_app;
GRANT CONNECT TO newspaper_app;
GRANT RESOURCE TO newspaper_app;
```

### 2. Backend Setup
```bash
cd newspaper-management
mvn clean install
mvn spring-boot:run
```

### 3. Frontend Setup
```bash
cd newspaper-frontend
npm install
npm start
```

### 4. Access Application
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8090/api

## 🏗️ Project Structure

```
NewsFlow/
├── newspaper-management/          # Spring Boot Backend
│   ├── src/main/java/com/example/newspaper/
│   │   ├── controller/           # REST Controllers
│   │   ├── entity/              # JPA Entities
│   │   ├── repository/          # Data Repositories
│   │   ├── service/             # Business Logic
│   │   └── ApcApplication.java  # Main Application
│   └── pom.xml                  # Maven Dependencies
├── newspaper-frontend/           # React Frontend
│   ├── src/
│   │   ├── components/          # Reusable Components
│   │   ├── pages/              # Main Pages
│   │   ├── services/           # API Services
│   │   └── contexts/           # React Contexts
│   └── package.json            # NPM Dependencies
└── start-full-application.bat   # Quick Start Script
```

## 📊 API Endpoints

### Core Entities
- `GET/POST/PUT/DELETE /api/hawkers` - Hawker management
- `GET/POST/PUT/DELETE /api/customers` - Customer management  
- `GET/POST/PUT/DELETE /api/newspapers` - Newspaper management
- `GET/POST/PUT/DELETE /api/subscriptions` - Subscription management
- `GET/POST /api/bills` - Billing operations

### Dashboard
- `GET /api/dashboard/stats` - System statistics
- `GET /api/dashboard/revenue-chart` - Revenue analytics
- `GET /api/dashboard/recent-activity` - Recent system activity

## 🎨 UI Features

- **Modern Design**: Professional SaaS-style interface
- **Responsive Layout**: Works seamlessly on all devices
- **Dark/Light Mode**: Theme toggle with system preference detection
- **Real-time Updates**: Live data refresh and notifications
- **Interactive Charts**: Revenue trends and analytics visualization
- **Data Tables**: Sortable, searchable, and paginated tables

## 🔧 Configuration

### Backend Configuration
Located in `newspaper-management/src/main/resources/application.properties`:
```properties
server.port=8090
spring.datasource.url=jdbc:oracle:thin:@localhost:1521:XE
spring.datasource.username=newspaper_app
spring.datasource.password=newspaper123
```

### Frontend Configuration
Located in `newspaper-frontend/.env`:
```env
REACT_APP_API_URL=http://localhost:8090/api
REACT_APP_APP_NAME=NewsFlow
REACT_APP_VERSION=1.0.0
```

## 🚀 Deployment

### Production Build
```bash
# Backend
cd newspaper-management
mvn clean package

# Frontend  
cd newspaper-frontend
npm run build
```

### Environment Setup
1. Configure production database connection
2. Update API URLs for production environment
3. Set up proper CORS configuration
4. Configure SSL certificates if required

## 🧪 Testing

### Backend Testing
```bash
cd newspaper-management
mvn test
```

### Frontend Testing
```bash
cd newspaper-frontend
npm test
```

## 📈 Performance

- **Optimized Database Queries**: Efficient JPA queries with proper indexing
- **Frontend Optimization**: Code splitting and lazy loading
- **Caching Strategy**: Strategic caching for improved performance
- **Responsive Design**: Mobile-first approach for all devices

## 🔒 Security Features

- **Input Validation**: Comprehensive server-side validation
- **Error Handling**: Secure error messages without sensitive data exposure
- **CORS Configuration**: Proper cross-origin resource sharing setup
- **Authentication Ready**: Token-based authentication infrastructure

## 📞 Support

For technical support or questions:
- Review the documentation in each module's README
- Check the API documentation for endpoint details
- Verify database connectivity and configuration
- Ensure all prerequisites are properly installed

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

---

**NewsFlow** - Professional Newspaper Management System
Built with ❤️ using Spring Boot, React, and Oracle Database
