import React, { useMemo, useState } from 'react';
import type { UpcomingProject, URPortal } from '../../types/academic';
import { getUniverseThemeById } from '../../utils/interactiveThemes';
import {
  getThemeSoundMuted,
  playThemeInteractionSound,
  setThemeSoundMuted,
} from '../../utils/themeSoundEngine';
import { MultiverseGalaxy3D } from '../MultiverseGalaxy3D';
import { ChristmasUniverseStage } from './ChristmasStage';
import { GtaViceStage } from './GtaViceStage';
import { MusicUniverseStage } from './MusicStages';
import { NewYearStage } from './NewYearStage';
import { SciFiPopStages } from './SciFiPopStages';
import { buildStageItems, type StageNodeItem } from './StageSpotlightDock';

interface InteractiveUniverseStageProps {
  universeThemeId: string;
  portals: URPortal[];
  upcomingProjects: UpcomingProject[];
  selectedId: string | null;
  onSelectPortal: (portal: URPortal) => void;
  onSelectUpcoming?: (project: UpcomingProject) => void;
  onOpenThemes?: () => void;
  heightClass?: string;
}

export const InteractiveUniverseStage: React.FC<InteractiveUniverseStageProps> = ({
  universeThemeId,
  portals,
  upcomingProjects,
  selectedId,
  onSelectPortal,
  onSelectUpcoming,
  onOpenThemes,
  heightClass,
}) => {
  const [isMuted, setIsMuted] = useState<boolean>(() => getThemeSoundMuted());
  const themeMeta = getUniverseThemeById(universeThemeId);

  const stageItems = useMemo(
    () => buildStageItems(portals, upcomingProjects),
    [portals, upcomingProjects]
  );

  // Default: render the full 3D Galaxy Orbit Stage
  if (!themeMeta) {
    return (
      <MultiverseGalaxy3D
        portals={portals}
        upcomingProjects={upcomingProjects}
        selectedId={selectedId}
        onSelectPortal={onSelectPortal}
        onSelectUpcoming={onSelectUpcoming}
        heightClass={heightClass}
      />
    );
  }

  const handleToggleMute = () => {
    setIsMuted((prev) => {
      const next = !prev;
      setThemeSoundMuted(next);
      return next;
    });
  };

  const handleSelectItem = (item: StageNodeItem, index: number) => {
    playThemeInteractionSound(themeMeta.id, index);
    if (item.kind === 'portal') {
      onSelectPortal(item.portal);
    } else if (onSelectUpcoming) {
      onSelectUpcoming(item.upcoming);
    }
  };

  if (themeMeta.id === 'piano-studio') {
    return (
      <MusicUniverseStage
        themeMeta={themeMeta}
        items={stageItems}
        selectedId={selectedId}
        onSelectItem={handleSelectItem}
        isMuted={isMuted}
        onToggleMute={handleToggleMute}
        onOpenThemes={onOpenThemes}
      />
    );
  }

  if (themeMeta.id === 'santa-christmas') {
    return (
      <ChristmasUniverseStage
        themeMeta={themeMeta}
        items={stageItems}
        selectedId={selectedId}
        onSelectItem={handleSelectItem}
        isMuted={isMuted}
        onToggleMute={handleToggleMute}
        onOpenThemes={onOpenThemes}
      />
    );
  }

  if (themeMeta.id === 'new-year') {
    return (
      <NewYearStage
        themeMeta={themeMeta}
        items={stageItems}
        selectedId={selectedId}
        onSelectItem={handleSelectItem}
        isMuted={isMuted}
        onToggleMute={handleToggleMute}
        onOpenThemes={onOpenThemes}
      />
    );
  }

  if (themeMeta.id === 'gta-vi') {
    return (
      <GtaViceStage
        themeMeta={themeMeta}
        items={stageItems}
        selectedId={selectedId}
        onSelectItem={handleSelectItem}
        isMuted={isMuted}
        onToggleMute={handleToggleMute}
        onOpenThemes={onOpenThemes}
      />
    );
  }

  return (
    <SciFiPopStages
      themeMeta={themeMeta}
      items={stageItems}
      selectedId={selectedId}
      onSelectItem={handleSelectItem}
      isMuted={isMuted}
      onToggleMute={handleToggleMute}
      onOpenThemes={onOpenThemes}
    />
  );
};
