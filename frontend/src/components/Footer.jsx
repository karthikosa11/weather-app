import './Footer.css'

function Footer() {
  const linkedInUrl = 'https://www.linkedin.com/school/pmaccelerator/'

  return (
    <footer className="app-footer">
      <div className="footer-content">
        <div className="footer-section footer-author">
          <p className="footer-label">Built by</p>
          <p className="footer-name">Karthik Osa</p>
        </div>
        <div className="footer-section footer-about">
          <p className="footer-label">About PM Accelerator</p>
          <p>
           From entry-level to VP of Product, we support PM professionals through every stage of their careers.
          </p>
          <p className="footer-link">
            <a href={linkedInUrl} target="_blank" rel="noopener noreferrer">
              Product Manager Accelerator on LinkedIn
            </a>
          </p>
        </div>
      </div>
    </footer>
  )
}

export default Footer
