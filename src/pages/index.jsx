import Layout from "./Layout.jsx";

import ChemistryBattle from "./ChemistryBattle";

import ClassManagement from "./ClassManagement";

import Home from "./Home";

import PastPaperBank from "./PastPaperBank";

import StudentProfile from "./StudentProfile";

import TeacherDashboard from "./TeacherDashboard";

import TopicAccessControl from "./TopicAccessControl";

import { BrowserRouter as Router, Route, Routes, useLocation } from 'react-router-dom';

const PAGES = {
    
    ChemistryBattle: ChemistryBattle,
    
    ClassManagement: ClassManagement,
    
    Home: Home,
    
    PastPaperBank: PastPaperBank,
    
    StudentProfile: StudentProfile,
    
    TeacherDashboard: TeacherDashboard,
    
    TopicAccessControl: TopicAccessControl,
    
}

function _getCurrentPage(url) {
    if (url.endsWith('/')) {
        url = url.slice(0, -1);
    }
    let urlLastPart = url.split('/').pop();
    if (urlLastPart.includes('?')) {
        urlLastPart = urlLastPart.split('?')[0];
    }

    const pageName = Object.keys(PAGES).find(page => page.toLowerCase() === urlLastPart.toLowerCase());
    return pageName || Object.keys(PAGES)[0];
}

// Create a wrapper component that uses useLocation inside the Router context
function PagesContent() {
    const location = useLocation();
    const currentPage = _getCurrentPage(location.pathname);
    
    return (
        <Layout currentPageName={currentPage}>
            <Routes>            
                
                    <Route path="/" element={<ChemistryBattle />} />
                
                
                <Route path="/ChemistryBattle" element={<ChemistryBattle />} />
                
                <Route path="/ClassManagement" element={<ClassManagement />} />
                
                <Route path="/Home" element={<Home />} />
                
                <Route path="/PastPaperBank" element={<PastPaperBank />} />
                
                <Route path="/StudentProfile" element={<StudentProfile />} />
                
                <Route path="/TeacherDashboard" element={<TeacherDashboard />} />
                
                <Route path="/TopicAccessControl" element={<TopicAccessControl />} />
                
            </Routes>
        </Layout>
    );
}

export default function Pages() {
    return (
        <Router>
            <PagesContent />
        </Router>
    );
}