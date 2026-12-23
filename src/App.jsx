import React from 'react'
import { Dock, Home, Navbar, Welcome, LoadingScreen} from '#components'
import { TerminalWindow, SafariWindow, ContactWindow, FinderWindow, ResumeWindow, TxtFileWindow, ImgFileWindow, PhotosWindow, AdminWindow } from '#windows'
import useContentStore from './store/content'
import useLocationStore from './store/location'

const App = () => {
  const { fetchContent, locations } = useContentStore();
  const { activeLocation, setActiveLocation } = useLocationStore();
  const [loading, setLoading] = React.useState(true);

  // Refresh the content in the background; the boot animation never waits for the API
  React.useEffect(() => {
    fetchContent();
    const timer = setTimeout(() => setLoading(false), 2000);
    return () => clearTimeout(timer);
  }, [fetchContent]);

  // Keep the folder open in Finder in step with refreshed content
  React.useEffect(() => {
    const folders = [...Object.values(locations), ...locations.work.children];
    const fresh = folders.find((folder) =>
      activeLocation?.dbId ? folder.dbId === activeLocation.dbId : folder.id === activeLocation?.id
    );
    if (fresh && fresh !== activeLocation) setActiveLocation(fresh);
  }, [locations, activeLocation, setActiveLocation]);

  if (loading) return <LoadingScreen />;

  return (
    <main>
      <Navbar />
      <Welcome />
      <Dock />

      <TerminalWindow />
      <SafariWindow />
      <ContactWindow />
      <FinderWindow />
      <ResumeWindow />
      <TxtFileWindow />
      <ImgFileWindow />
      <PhotosWindow />
      <AdminWindow />
      <Home />
    </main>
  )
}

export default App
