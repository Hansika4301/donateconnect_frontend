import { Link } from 'react-router-dom';
import { Heart, Mail, Phone, MapPin } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="footer-brand"><Heart size={18} style={{display:'inline',marginRight:8}} fill="currentColor" />DonationConnect</div>
            <p className="footer-desc">Connecting donors, recipients, and logistics partners to make a real difference in communities worldwide.</p>
          </div>
          <div>
            <div className="footer-heading">Platform</div>
            <ul className="footer-links">
              <li><Link to="/">Home</Link></li>
              <li><Link to="/campaigns">Campaigns</Link></li>
              <li><Link to="/signup">Get Started</Link></li>
            </ul>
          </div>
          <div>
            <div className="footer-heading">Roles</div>
            <ul className="footer-links">
              <li><a href="#">Donors</a></li>
              <li><a href="#">Recipients</a></li>
              <li><a href="#">Logistics</a></li>
            </ul>
          </div>
          <div>
            <div className="footer-heading">Contact</div>
            <ul className="footer-links">
              <li><Mail size={13} style={{display:'inline',marginRight:6}} />info@donationconnect.org</li>
              <li><Phone size={13} style={{display:'inline',marginRight:6}} />+1 (555) 000-1234</li>
              <li><MapPin size={13} style={{display:'inline',marginRight:6}} />New York, NY 10001</li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2024 DonationConnect. All rights reserved.</span>
          <span>Built with ❤️ for communities</span>
        </div>
      </div>
    </footer>
  );
}
