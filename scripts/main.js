Hooks.on(
    "init",
    () => {
        const flagSystemPath = foundry.utils.isNewerVersion(game.version, "13") ? "flags.system" : "flags.pf2e";

        const mappings = {
            /**
             * Pathfinder
             */
            "advanced-concoction": {
                class: "alchemist",
                flag: "advancedConcoction"
            },
            "animists-power": {
                class: "animist",
                flag: "animistsPower"
            },
            "advanced-fury": {
                class: "barbarian",
                flag: "advancedFury"
            },
            "advanced-muses-whispers": {
                class: "bard",
                flag: "advancedMusesWhispers"
            },
            "advanced-devotion": {
                class: "champion",
                flag: "advancedDevotion"
            },
            "advanced-dogma": {
                class: "cleric",
                flag: "advancedDogma"
            },
            "advanced-field-training": {
                class: "commander",
                flag: "advancedFieldTraining"
            },
            "advanced-wilding": {
                class: "druid",
                flag: "advancedWilding"
            },
            "advanced-glory": {
                class: "exemplar",
                flag: "advancedGlory"
            },
            "advanced-maneuver": {
                class: "fighter",
                flag: "advancedManeuver"
            },
            "advanced-defender": {
                class: "guardian",
                flag: "advancedDefender"
            },
            "advanced-shooting": {
                class: "gunslinger",
                flag: "advancedShooting"
            },
            "advanced-breakthrough": {
                class: "inventor",
                flag: "advancedBreakthrough"
            },
            "advanced-deduction": {
                class: "investigator",
                flag: "advancedDeduction"
            },
            "advanced-element-control": {
                class: "kineticist",
                flag: "advancedElementControl",
                additionalFilters: [
                    {
                        "or": [
                            {
                                "not": "item:trait:impulse"
                            },
                            `item:trait:{actor|${flagSystemPath}.kineticist.gate.one}`,
                            `item:trait:{actor|${flagSystemPath}.kineticist.gate.two}`
                        ]
                    }
                ]
            },
            "advanced-martial-magic": {
                class: "magus",
                flag: "advancedMartialMagic"
            },
            "advanced-kata": {
                class: "monk",
                flag: "advancedKata"
            },
            "advanced-mysteries": {
                class: "oracle",
                flag: "advancedMysteries"
            },
            "advanced-thoughtform": {
                class: "psychic",
                flag: "advancedThoughform"
            },
            "advanced-hunters-trick": {
                class: "ranger",
                flag: "advancedHuntersTrick"
            },
            "advanced-trickery": {
                class: "rogue",
                flag: "advancedTrickery"
            },
            "advanced-blood-potency": {
                class: "sorcerer",
                flag: "advancedBloodPotency"
            },
            "advanced-synergy": {
                class: "summoner",
                flag: "advancedSynergy"
            },
            "advanced-flair": {
                class: "swashbuckler",
                flag: "advancedFlair"
            },
            "advanced-thaumaturgy": {
                class: "thaumaturge",
                flag: "advancedThaumatugy"
            },
            "advanced-witchcraft": {
                class: "witch",
                flag: "advancedWitchcraft"
            },
            "advanced-arcana": {
                class: "wizard",
                flag: "advancedArcana"
            },

            /**
             * Starfinder
             */
            "advanced-leadership": {
                class: "envoy",
                flag: "advancedLeadership"
            },
            "advanced-mysticism": {
                class: "mystic",
                flag: "advancedMysticism"
            },
            "advanced-gunner": {
                class: "operative",
                flag: "advancedGunner"
            },
            "advanced-stellar-attunement": {
                class: "solarion",
                flag: "advancedStellarAttunement"
            },
            "advanced-soldier-training": {
                class: "soldier",
                flag: "advancedSoldierTraining"
            },
            "advanced-distortion": {
                class: "witchwarper",
                flag: "advancedDistortion"
            }
        };

        Hooks.on(
            "preCreateItem",
            (document, data) => {
                if (data.type !== "feat" || data.flags["pf2e-sf2e-multiclass-feat-support"]?.updated) {
                    return;
                }

                // See if the feat's slug is in our mapping
                const mapping = mappings[data.system.slug];
                if (!mapping) {
                    return;
                }

                const actor = document.actor;
                if (!actor) {
                    return;
                }

                const choiceSetRule = {
                    "adjustName": false,
                    "choices": {
                        "filter": [
                            "item:category:class",
                            `item:trait:${mapping.class}`,
                            {
                                "lte": [
                                    "item:level",
                                    Math.floor(data.system.level.taken / 2)
                                ]
                            }
                        ],
                        "itemType": "feat"
                    },
                    "flag": mapping.flag,
                    "key": "ChoiceSet",
                    "prompt": "PF2E.SpecificRule.Prompt.AdvancedMulticlassFeat"
                };

                choiceSetRule.choices.filter.push(...mapping.additionalFilters ?? []);

                data.system.rules.push(
                    choiceSetRule,
                    {
                        "key": "GrantItem",
                        "uuid": `{item|${flagSystemPath}.rulesSelections.${mapping.flag}}`
                    }
                );

                foundry.utils.mergeObject(
                    data.flags,
                    {
                        "pf2e-sf2e-multiclass-feat-support": {
                            "updated": true
                        }
                    }
                );

                // Start the creation process again so the rules take effect
                actor.createEmbeddedDocuments("Item", [data]);

                // Cancel this creation since we have a new one
                return false;
            }
        );
    }
);
