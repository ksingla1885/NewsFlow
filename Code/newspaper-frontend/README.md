# NewsFlow - Newspaper Management System Frontend

A modern, professional, and visually attractive frontend for the Newspaper Management System built with React, TailwindCSS, and Framer Motion.

## 🚀 Features

### ✨ Modern UI/UX
- **Futuristic Design**: Professional SaaS dashboard with neon glow effects
- **Dark/Light Mode**: Smooth theme toggle with system preference detection
- **Responsive Layout**: Mobile-first design that works on all devices
- **Smooth Animations**: Page transitions and hover effects using Framer Motion
- **Neon Glow Effects**: Cyan, purple, and electric blue accent colors

### 📱 Pages & Navigation
- **Dashboard**: Overview with statistics cards, charts, and recent activity
- **Hawkers Management**: CRUD operations for delivery personnel
- **Customers Management**: Customer registration and hawker assignment
- **Newspapers Management**: Publication management with pricing
- **Subscriptions**: Customer-newspaper-hawker relationship management
- **Billing & Reports**: Monthly bill generation, payment tracking, and CSV export

### 🎨 UI Components
- **Sidebar Navigation**: Collapsible with icons and hover animations
- **Top Navigation**: Search bar, notifications, and profile dropdown
- **Data Tables**: Sortable, searchable, and paginated tables
- **Modal Popups**: For adding/editing entities
- **Statistics Cards**: Animated cards with neon glow effects
- **Charts**: Revenue trends and payment status visualization

### 🔧 Technical Features
- **API Integration**: Axios-based service layer for Spring Boot backend
- **Error Handling**: Toast notifications and loading states
- **Form Validation**: Input validation with error messages
- **State Management**: React hooks for local state management
- **Performance**: Optimized with React best practices

## 🛠️ Tech Stack

- **React 18**: Modern React with hooks
- **TailwindCSS**: Utility-first CSS framework
- **Framer Motion**: Animation library for smooth transitions
- **Lucide Icons**: Modern, lightweight icon library
- **Recharts**: Chart library for data visualization
- **Axios**: HTTP client for API calls
- **React Router**: Client-side routing
- **React Hot Toast**: Beautiful toast notifications

## 🚀 Getting Started

### Prerequisites
- Node.js 16+ and npm/yarn
- Spring Boot backend running on `http://localhost:8090`

### Installation

1. **Clone and navigate to the project**
   ```bash
   cd d:/NEWS/newspaper-frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm start
   ```

4. **Open your browser**
   Navigate to `http://localhost:3000`

### Build for Production
```bash
npm run build
```

## 📁 Project Structure

```
src/
├── components/
│   ├── Dashboard/          # Dashboard-specific components
│   ├── Layout/             # Layout components (Sidebar, Navbar)
│   └── UI/                 # Reusable UI components
├── contexts/               # React contexts (Theme)
├── pages/                  # Main page components
├── services/               # API service layer
├── App.js                  # Main app component
├── index.js               # Entry point
└── index.css              # Global styles
```

## 🎨 Design System

### Colors
- **Primary**: Neon cyan (#00ffff) to purple (#a855f7) gradients
- **Secondary**: Blue (#3b82f6) and electric blue variants
- **Dark Theme**: Deep blacks (#0a0a0a) with subtle borders
- **Light Theme**: Clean whites with gray accents

### Typography
- **Font**: Inter (Google Fonts)
- **Weights**: 300, 400, 500, 600, 700, 800
- **Responsive**: Scales appropriately across devices

### Animations
- **Page Transitions**: Fade in/out with Framer Motion
- **Hover Effects**: Scale and glow transformations
- **Loading States**: Smooth spinners and skeleton screens
- **Scroll Animations**: Progressive disclosure of content

## 🔌 API Integration

The frontend is designed to work with the Spring Boot backend. Key API endpoints:

- **Hawkers**: `/api/hawkers` - CRUD operations
- **Customers**: `/api/customers` - Customer management
- **Newspapers**: `/api/newspapers` - Publication management
- **Subscriptions**: `/api/subscriptions` - Subscription management
- **Billing**: `/api/bills` - Bill generation and payment tracking
- **Dashboard**: `/api/dashboard` - Statistics and analytics

### API Service Layer
Located in `src/services/api.js`, provides:
- Axios instance with interceptors
- Error handling and toast notifications
- Authentication token management
- Typed API methods for all endpoints

## 📱 Responsive Design

- **Mobile**: Optimized for phones (320px+)
- **Tablet**: Enhanced layout for tablets (768px+)
- **Desktop**: Full featured experience (1024px+)
- **Large Screens**: Optimized for large displays (1440px+)

## 🎯 Key Features Demo

### Dashboard
- Real-time statistics with animated counters
- Revenue chart with gradient fills
- Recent activity feed with icons
- Quick action cards with hover effects

### Data Management
- Sortable and searchable tables
- Modal forms with validation
- Bulk operations and filters
- Export functionality (CSV)

### User Experience
- Smooth page transitions
- Loading states and error handling
- Toast notifications for feedback
- Keyboard navigation support

## 🚀 Deployment

### Development
```bash
npm start
```

### Production Build
```bash
npm run build
npm install -g serve
serve -s build
```

### Environment Variables
Create a `.env` file for configuration:
```env
REACT_APP_API_URL=http://localhost:8080/api
REACT_APP_APP_NAME=NewsFlow
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🎉 Acknowledgments

- **TailwindCSS** for the utility-first CSS framework
- **Framer Motion** for smooth animations
- **Lucide** for beautiful icons
- **Recharts** for data visualization
- **React Team** for the amazing framework

---

**Built with ❤️ for modern newspaper management**
