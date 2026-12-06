/*
 * Entscheidet anhand des übergebenen Dialogzustands, ob der Filterdialog, ein
 * vollständiges Profil oder ein neuer Match angezeigt wird. Sie setzt dafür kleinere
 * Komponenten zusammen und bekommt Schließen und Navigation als Funktionen übergeben.
 */

import Dialog from "./Dialog";
import FilterDialog from "./FilterDialog";
import ProfileDetails from "./ProfileDetails";
import Photo from "./Photo";
import HeartMark from "./HeartMark";
import Icon from "./Icon";
export default function AppDialogs({
  modal,
  close,
  filters,
  applyFilters,
  self,
  navigate,
}) {
  if (!modal) return null;
  if (modal.type === "filters")
    return (
      <FilterDialog filters={filters} onClose={close} onApply={applyFilters} />
    );
  const profile = modal.profile;
  if (modal.type === "details")
    return (
      <Dialog
        title={`Profil von ${profile.name}`}
        onClose={close}
        className="profile-dialog"
      >
        <div className="detail-photo">
          <Photo profile={profile} />
          <div>
            <h2>
              {profile.name}, {profile.age}
            </h2>
            <p>
              {profile.course} · {profile.campus}
            </p>
          </div>
        </div>
        <ProfileDetails profile={profile} />
      </Dialog>
    );
  return (
    <Dialog
      title={`Match mit ${profile.name}`}
      onClose={close}
      className="match-dialog"
    >
      <span className="match-spark">
        <HeartMark />
      </span>
      <p className="eyebrow">ZWEI LIKES. EIN ANFANG.</p>
      <h2>
        Da ist ein <span>Funke.</span>
      </h2>
      <p>Du und {profile.name} findet euch interessant.</p>
      <div className="match-duo">
        <span className="match-self">{self.name[0].toUpperCase()}</span>
        <Photo profile={profile} />
        <span className="duo-heart">
          <Icon name="heart" />
        </span>
      </div>
      <button className="button primary" onClick={() => navigate("matches")}>
        Zu deinen Matches
        <Icon name="arrow" />
      </button>
      <button className="text-button" onClick={close}>
        Weiter entdecken
      </button>
      <p className="page-note">
        Demo-Match: Ein Gegenlike ist hier vorbereitet.
      </p>
    </Dialog>
  );
}
