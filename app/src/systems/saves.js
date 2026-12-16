// saves.js
import { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { createWorld } from './world.js'

const SAVE_KEY = 'terrarium-save';

export function useSaves({ nodeId, state, world, catalogue, nodes, setState, setWorld, setCatalogue, setSidebarOpen }) {
	const { t } = useTranslation();
	const [toast, setToast] = useState(null);

	const buildSave = () => ({ version: 1, nodeId, state, world, catalogue });

	const saveGame = () => {
		try {
			localStorage.setItem(SAVE_KEY, JSON.stringify(buildSave()));
			setToast(t('ui.saved', 'Game saved'));
		} catch {
			setToast(t('ui.saveFailed', "Couldn't save the game"));
		}
	};

	const loadGame = () => {
		try {
			const data = JSON.parse(localStorage.getItem(SAVE_KEY));
			if (!data || !nodes[data.nodeId]) 
				throw (new Error('invalid save'));

			setState(data.state ?? {});
			setWorld(data.world ?? createWorld());
			setCatalogue(data.catalogue ?? {});
			window.location.hash = data.nodeId;
			setSidebarOpen(false);
			setToast(t('ui.loaded', 'Game loaded'));
		} catch {
			setToast(t('ui.noSave', 'No saved game found'));
		}
	};

	const exportGame = () => {
		const blob = new Blob([JSON.stringify(buildSave(), null, 2)], { type: 'application/json' });
		const url = URL.createObjectURL(blob);
		const link = document.createElement('a');
		link.href = url;
		link.download = 'terrarium-save.json';
		link.click();
		URL.revokeObjectURL(url);
	};

	useEffect(() => {
		if (!toast) 
			return;
		const id = setTimeout(() => setToast(null), 1800);
		return () => clearTimeout(id);
	}, [toast]);

	return { toast, setToast, saveGame, loadGame, exportGame };
}