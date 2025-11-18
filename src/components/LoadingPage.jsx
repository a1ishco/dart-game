import './LoadingPage.css';
import logo from '../assets/logo.jpg';

const LoadingPage = () => {
    return (
        <div className="loading-page">
            <img src={logo} alt="Logo" className="loading-logo" />
        </div>
    );
};

export default LoadingPage;

