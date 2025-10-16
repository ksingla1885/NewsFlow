# NewsFlow Deployment Guide

This guide provides comprehensive instructions for deploying NewsFlow in production environments.

## 🚀 Production Deployment

### Prerequisites

#### System Requirements
- **Operating System**: Windows Server 2019+ or Linux (Ubuntu 20.04+)
- **Java Runtime**: OpenJDK 17 or Oracle JDK 17+
- **Database**: Oracle Database 19c or Oracle XE 21c
- **Web Server**: Nginx or Apache (for frontend static files)
- **Memory**: Minimum 4GB RAM (8GB recommended)
- **Storage**: Minimum 10GB available space

#### Software Dependencies
- **Maven 3.8+** - For building the backend
- **Node.js 18+** - For building the frontend
- **Oracle Database Client** - For database connectivity

### 1. Database Setup

#### Create Production Database User
```sql
-- Connect as SYSTEM or DBA user
CREATE USER newsflow_prod IDENTIFIED BY "SecurePassword123!";
GRANT CREATE SESSION TO newsflow_prod;
GRANT CREATE TABLE TO newsflow_prod;
GRANT CREATE SEQUENCE TO newsflow_prod;
GRANT CREATE INDEX TO newsflow_prod;
GRANT UNLIMITED TABLESPACE TO newsflow_prod;
GRANT CONNECT TO newsflow_prod;
GRANT RESOURCE TO newsflow_prod;

-- Grant additional privileges for production
GRANT CREATE VIEW TO newsflow_prod;
GRANT CREATE PROCEDURE TO newsflow_prod;
GRANT CREATE TRIGGER TO newsflow_prod;
```

#### Database Configuration
```sql
-- Optimize database for production
ALTER SYSTEM SET shared_pool_size = 256M;
ALTER SYSTEM SET buffer_cache_size = 512M;
ALTER SYSTEM SET log_buffer = 10485760;
```

### 2. Backend Deployment

#### Build Production JAR
```bash
cd newspaper-management
mvn clean package -Pprod -DskipTests
```

#### Production Configuration
Create `application-prod.properties`:
```properties
# Server Configuration
server.port=8090
server.servlet.context-path=/api

# Database Configuration
spring.datasource.url=jdbc:oracle:thin:@your-db-server:1521:PROD
spring.datasource.username=newsflow_prod
spring.datasource.password=SecurePassword123!
spring.datasource.driver-class-name=oracle.jdbc.OracleDriver

# Connection Pool Configuration
spring.datasource.hikari.maximum-pool-size=20
spring.datasource.hikari.minimum-idle=5
spring.datasource.hikari.connection-timeout=30000
spring.datasource.hikari.idle-timeout=600000
spring.datasource.hikari.max-lifetime=1800000

# JPA Configuration
spring.jpa.hibernate.ddl-auto=validate
spring.jpa.show-sql=false
spring.jpa.properties.hibernate.format_sql=false
spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.Oracle12cDialect

# Logging Configuration
logging.level.com.example.newspaper=INFO
logging.level.org.springframework.web=WARN
logging.level.org.hibernate=WARN
logging.file.name=logs/newsflow.log
logging.file.max-size=10MB
logging.file.max-history=30

# Security Configuration
server.error.include-message=never
server.error.include-binding-errors=never
server.error.include-stacktrace=never

# CORS Configuration (Update with your domain)
app.cors.allowed-origins=https://your-domain.com,https://www.your-domain.com
```

#### Systemd Service (Linux)
Create `/etc/systemd/system/newsflow-backend.service`:
```ini
[Unit]
Description=NewsFlow Backend Service
After=network.target

[Service]
Type=simple
User=newsflow
WorkingDirectory=/opt/newsflow/backend
ExecStart=/usr/bin/java -jar -Dspring.profiles.active=prod newsflow-backend.jar
Restart=always
RestartSec=10
StandardOutput=syslog
StandardError=syslog
SyslogIdentifier=newsflow-backend

[Install]
WantedBy=multi-user.target
```

#### Windows Service
Use NSSM (Non-Sucking Service Manager) or create a batch script:
```batch
@echo off
cd /d "C:\NewsFlow\backend"
java -jar -Dspring.profiles.active=prod newsflow-backend.jar
```

### 3. Frontend Deployment

#### Build Production Assets
```bash
cd newspaper-frontend

# Install dependencies
npm ci --only=production

# Build for production
npm run build
```

#### Environment Configuration
Create `.env.production`:
```env
REACT_APP_API_URL=https://api.your-domain.com/api
REACT_APP_APP_NAME=NewsFlow
REACT_APP_VERSION=1.0.0
GENERATE_SOURCEMAP=false
```

#### Nginx Configuration
```nginx
server {
    listen 80;
    listen 443 ssl http2;
    server_name your-domain.com www.your-domain.com;

    # SSL Configuration
    ssl_certificate /path/to/certificate.crt;
    ssl_certificate_key /path/to/private.key;

    # Frontend Static Files
    location / {
        root /var/www/newsflow/build;
        index index.html;
        try_files $uri $uri/ /index.html;
        
        # Cache static assets
        location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
            expires 1y;
            add_header Cache-Control "public, immutable";
        }
    }

    # API Proxy
    location /api/ {
        proxy_pass http://localhost:8090/api/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        # CORS Headers
        add_header Access-Control-Allow-Origin "https://your-domain.com";
        add_header Access-Control-Allow-Methods "GET, POST, PUT, DELETE, OPTIONS";
        add_header Access-Control-Allow-Headers "Content-Type, Authorization";
    }

    # Security Headers
    add_header X-Frame-Options DENY;
    add_header X-Content-Type-Options nosniff;
    add_header X-XSS-Protection "1; mode=block";
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains";
}
```

### 4. SSL/TLS Configuration

#### Let's Encrypt (Free SSL)
```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx

# Obtain certificate
sudo certbot --nginx -d your-domain.com -d www.your-domain.com

# Auto-renewal
sudo crontab -e
# Add: 0 12 * * * /usr/bin/certbot renew --quiet
```

### 5. Monitoring & Logging

#### Application Monitoring
```bash
# Install and configure monitoring tools
# Prometheus + Grafana for metrics
# ELK Stack for log analysis
```

#### Health Check Endpoints
The application provides health check endpoints:
- `GET /api/dashboard/stats` - Application statistics
- Database connectivity is automatically monitored

### 6. Backup Strategy

#### Database Backup
```bash
# Daily backup script
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/backup/newsflow"
mkdir -p $BACKUP_DIR

# Oracle Database Export
expdp newsflow_prod/SecurePassword123! \
  directory=BACKUP_DIR \
  dumpfile=newsflow_$DATE.dmp \
  logfile=newsflow_backup_$DATE.log

# Compress and archive
gzip $BACKUP_DIR/newsflow_$DATE.dmp

# Keep only last 30 days of backups
find $BACKUP_DIR -name "*.dmp.gz" -mtime +30 -delete
```

#### Application Backup
```bash
# Backup application files and configuration
tar -czf /backup/newsflow/app_backup_$DATE.tar.gz \
  /opt/newsflow/ \
  /etc/nginx/sites-available/newsflow \
  /etc/systemd/system/newsflow-backend.service
```

### 7. Security Considerations

#### Database Security
- Use strong passwords and change default credentials
- Enable Oracle Database encryption
- Configure database firewall rules
- Regular security patches and updates

#### Application Security
- Keep Java and Node.js runtime updated
- Regular dependency updates
- Configure proper CORS policies
- Implement rate limiting
- Use HTTPS everywhere

#### Server Security
- Configure firewall (UFW/iptables)
- Disable unnecessary services
- Regular OS security updates
- Monitor system logs

### 8. Performance Optimization

#### Database Optimization
```sql
-- Create indexes for better performance
CREATE INDEX idx_customer_hawker ON customer(hawker_id);
CREATE INDEX idx_subscription_customer ON subscription(customer_id);
CREATE INDEX idx_subscription_newspaper ON subscription(newspaper_id);
CREATE INDEX idx_bill_customer ON bill(customer_id);
CREATE INDEX idx_bill_date ON bill(billing_month);
```

#### Application Optimization
- Configure JVM heap size: `-Xmx2g -Xms1g`
- Enable JVM garbage collection logging
- Configure connection pooling
- Enable response compression in Nginx

### 9. Troubleshooting

#### Common Issues
1. **Database Connection Issues**
   - Check Oracle listener status
   - Verify network connectivity
   - Check firewall rules

2. **Application Startup Issues**
   - Check Java version compatibility
   - Verify configuration files
   - Review application logs

3. **Frontend Issues**
   - Check API connectivity
   - Verify CORS configuration
   - Check browser console for errors

#### Log Locations
- **Backend Logs**: `/opt/newsflow/logs/newsflow.log`
- **Nginx Logs**: `/var/log/nginx/access.log`, `/var/log/nginx/error.log`
- **System Logs**: `/var/log/syslog`

### 10. Maintenance

#### Regular Tasks
- **Daily**: Monitor system resources and logs
- **Weekly**: Review application performance metrics
- **Monthly**: Update dependencies and security patches
- **Quarterly**: Full system backup and disaster recovery testing

#### Update Procedure
1. Test updates in staging environment
2. Schedule maintenance window
3. Backup current system
4. Deploy updates
5. Verify functionality
6. Monitor for issues

---

## 📞 Production Support

For production deployment support:
- Review application logs for specific error messages
- Check database connectivity and performance
- Verify server resources (CPU, memory, disk space)
- Ensure all services are running correctly

**NewsFlow Production Deployment Guide v1.0.0**
