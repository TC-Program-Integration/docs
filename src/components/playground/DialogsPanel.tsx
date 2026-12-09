import { useState } from "react";
import {
  AddIcon,
  AirplaneIcon,
  Alert,
  ArrowCounterclockwiseIcon,
  Button,
  CalendarIcon,
  CheckmarkSaveIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ConfirmDialog,
  DismissIcon,
  FilterIcon,
  FlagIcon,
  InfoIcon,
  LinesIcon,
  LinkIcon,
  MenuButton,
  Modal,
  MoreIcon,
  PeopleTeamIcon,
  PersonIcon,
  PrintIcon,
  ProhibitedIcon,
  Section,
  SettingsIcon,
  Spinner,
  TableListIcon,
  TagIcon,
  TestDataBox,
  TrayIcon,
  WarningTriangleIcon,
  useLanguage,
} from "@tc-program-integration/power-kit/ui";

const ALL_ICONS = [
  ["Add", AddIcon],
  ["Airplane", AirplaneIcon],
  ["Reset", ArrowCounterclockwiseIcon],
  ["Calendar", CalendarIcon],
  ["Save", CheckmarkSaveIcon],
  ["Down", ChevronDownIcon],
  ["Left", ChevronLeftIcon],
  ["Right", ChevronRightIcon],
  ["Dismiss", DismissIcon],
  ["Filter", FilterIcon],
  ["Flag", FlagIcon],
  ["Info", InfoIcon],
  ["Lines", LinesIcon],
  ["Link", LinkIcon],
  ["More", MoreIcon],
  ["Team", PeopleTeamIcon],
  ["Person", PersonIcon],
  ["Print", PrintIcon],
  ["Prohibited", ProhibitedIcon],
  ["Settings", SettingsIcon],
  ["Table", TableListIcon],
  ["Tag", TagIcon],
  ["Tray", TrayIcon],
  ["Warning", WarningTriangleIcon],
] as const;

export function DialogsPanel({ initialModal = false }: { initialModal?: boolean }) {
  const { language } = useLanguage();
  const fr = language === "fr";
  const [modalOpen, setModalOpen] = useState(initialModal);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [statusNote, setStatusNote] = useState("");

  return (
    <div className="pk-demo-stack">
      <div className="pk-demo-inline">
        <Button
          id="demo-open-modal"
          secondary
          onClick={() => {
            setModalOpen(true);
          }}
        >
          {fr ? "Ouvrir la fenêtre modale…" : "Open Modal…"}
        </Button>
        <Button
          id="demo-open-confirm"
          secondary
          danger
          onClick={() => {
            setConfirmOpen(true);
          }}
        >
          {fr ? "Dialogue de confirmation…" : "Open ConfirmDialog…"}
        </Button>
        <MenuButton
          id="demo-menu-actions"
          label={fr ? "Plus d'actions" : "More actions"}
          icon={<MoreIcon />}
          items={[
            {
              id: "print",
              label: fr ? "Imprimer" : "Print",
              icon: <PrintIcon />,
              onSelect: () => {
                setStatusNote(fr ? "Action choisie : Imprimer" : "Selected action: Print");
              },
            },
            {
              id: "tag",
              label: fr ? "Étiqueter" : "Add tag",
              icon: <TagIcon />,
              onSelect: () => {
                setStatusNote(fr ? "Action choisie : Étiqueter" : "Selected action: Add tag");
              },
            },
          ]}
        />
      </div>

      {statusNote ? <Alert kind="success">{statusNote}</Alert> : null}

      <Spinner label={fr ? "Indicateur de chargement (Spinner)" : "Loading records (Spinner)"} />

      <TestDataBox
        onFill={() => {
          setStatusNote(fr ? "Données de test remplies (visible hors production)." : "Filled test data (non-production only).");
        }}
      />

      <Section title={fr ? "Catalogue des 24 icônes SVG" : "Built-in 24 SVG Icons"}>
        <div className="pk-demo-icons">
          {ALL_ICONS.map(([name, Icon]) => (
            <div key={name} className="pk-demo-icon-chip">
              <Icon />
              <span>{name}</span>
            </div>
          ))}
        </div>
      </Section>

      <Modal
        id="demo-modal"
        open={modalOpen}
        title={fr ? "Fenêtre modale accessible" : "Accessible Modal Dialog"}
        closeLabel={fr ? "Fermer" : "Close"}
        onClose={() => {
          setModalOpen(false);
        }}
      >
        <p>
          {fr
            ? "Le focus reste piégé au clavier ; en dessous de 600 px, la fenêtre glisse en feuille inférieure mobile."
            : "Keyboard focus stays trapped inside; below 600px, this modal automatically becomes a mobile bottom sheet."}
        </p>
      </Modal>

      <ConfirmDialog
        id="demo-confirm"
        open={confirmOpen}
        title={fr ? "Archiver cet enregistrement ?" : "Archive this record?"}
        confirmLabel={fr ? "Archiver" : "Archive"}
        danger
        onConfirm={() => {
          setConfirmOpen(false);
          setStatusNote(fr ? "Confirmation validée." : "Confirmed archive action.");
        }}
        onCancel={() => {
          setConfirmOpen(false);
          setStatusNote(fr ? "Action annulée." : "Cancelled.");
        }}
      >
        {fr ? "Cette opération de démonstration ne modifie aucune donnée." : "This demo confirmation does not mutate any data."}
      </ConfirmDialog>
    </div>
  );
}
