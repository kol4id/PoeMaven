import { StashPage } from './components/stash-page';
import './ui-kit/styles/colors.module.scss';
import './ui-kit/styles/constants.module.scss';
import './ui-kit/styles/typography.module.scss';
import './ui-kit/styles/mixins.module.scss';

// Global reset/base styles can be handled here or in index.css
// For now, ensuring body takes up full height and has dark background
import './index.css';

function App() {
  return (
    <StashPage />
  );
}

export default App;
