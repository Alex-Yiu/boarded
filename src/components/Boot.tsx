// Same look as the loading screen in index.html, shown while saved stubs load from the phone's storage.
import favicon from '../../public/favicon.svg?raw';

export function Boot() {
  return (
    <div className="boot" role="status" aria-label="Loading Boarded">
      <span className="boot-mark" dangerouslySetInnerHTML={{ __html: favicon }} />
      <div className="boot-bar"><i /></div>
    </div>
  );
}
