//By Ryan Anthony Khireddine 40315218

import joplin from 'api';
import { ContentScriptType, MenuItemLocation } from 'api/types';

joplin.plugins.register({
	onStart: async function () {
		console.info('Synonym Finder plugin started!');
		
		await joplin.contentScripts.register( //This registers the contentScript (which runs inside the Markdown editor of Joplin)
			ContentScriptType.CodeMirrorPlugin,
			'synonymFinderScript',
			'./contentScript.js'
		);

		await joplin.contentScripts.onMessage('synonymFinderScript', async (message: any) => { //Waits for contentScript to send it data
			if (message.type === 'synonymRequest') {
				//Logs the captured data. THIS IS WHAT IS BEING SENT TO THE BACKEND (Hi Liam)
				console.info('Synonym Request Received');
				console.info('Selected word:', message.word);
				console.info('Sentence context sent to backend:', message.context);

				//THIS IS WHERE: selectedWord and sentenceContext ARE SENT TO THE BACKEND.

				//TEMPORARY: Acknoledges that the plugin received thw word and sentence from contextScript.
				return { status: 'received' }; 
			}

			if (message.type === 'ready') { //FOr the synonym UI
				return { status: 'ok' };
			}
		});

		await joplin.commands.register({ //Saves the "Find Synonym" command
			name: 'findSynonym',
			label: 'Find Synonym',
			execute: async () => {
				await joplin.commands.execute('editor.execCommand', { //Prompts the Synonym Finder
					name: 'triggerSynonymFinder',
					args: [],
				});
			},
		});
 
		await joplin.views.menuItems.create( //Adds the command to the menu
			'findSynonymMenuItem',
			'findSynonym',
			MenuItemLocation.EditorContextMenu
		);
	},
});