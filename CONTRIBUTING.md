# Contributing to MAMA-SAFE

Thank you for your interest in contributing to MAMA-SAFE! This project aims to democratize maternal healthcare using open AI.

## How to Contribute

### Reporting Issues
- Use GitHub Issues to report bugs
- Include detailed reproduction steps
- For security issues, email team@healthai-innovators.org directly

### Code Contributions
1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Setup
```bash
# Clone your fork
git clone https://github.com/YOUR_USERNAME/mama-safe.git
cd mama-safe

# Backend setup
pip install -r src/backend/requirements.txt

# Frontend setup
cd src/frontend
npm install
```

### Priority Areas
- [ ] Additional language support (i18n)
- [ ] Ultrasound image analysis integration
- [ ] FHIR/HL7 compliance for EHR integration
- [ ] Offline map integration for referral navigation
- [ ] Voice input for low-literacy users
- [ ] SMS/WhatsApp integration for follow-up

### Code Standards
- Python: PEP 8, type hints encouraged
- JavaScript: ESLint config provided
- Tests required for new features
- Documentation updates for API changes

### Clinical Safety
- All medical features must include appropriate warnings
- Conservative risk thresholds (safety-first)
- Peer review for any clinical logic changes

## Questions?
Join our [Discord](https://discord.gg/mamasafe) or email team@healthai-innovators.org
