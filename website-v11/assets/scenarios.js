(function(){
  "use strict";
  // A selected example replaces all three process cards and animates them from the right.
  const scenarios={
    reports:{sourceTitle:"CRM · Finance · Operations",sourceText:"Bring your business data together.",engineTitle:"Connect + analyse",engineText:"Extract, validate and interpret the relevant information.",outcomeTitle:"A decision-ready briefing",outcomeText:"Your team gets a consistent, useful view of the business."},
    workflow:{sourceTitle:"Email · Requests · Approvals",sourceText:"Gather requests from the tools your team already uses.",engineTitle:"Route + automate",engineText:"Apply rules, coordinate actions and surface decisions for approval.",outcomeTitle:"A connected workflow",outcomeText:"Relevant tasks reach the right people, with fewer manual handovers."},
    product:{sourceTitle:"Users · Data · Existing APIs",sourceText:"Understand the customer journey and connect system inputs.",engineTitle:"Design + engineer",engineText:"Build and validate secure application features and integrations.",outcomeTitle:"A useful digital product",outcomeText:"Give your customers and teams a connected, coherent experience."}
  };
  const scenarioButtons=[...document.querySelectorAll("button[data-scenario]")];
  const fieldIds={sourceTitle:"source-title",sourceText:"source-text",engineTitle:"engine-title",engineText:"engine-text",outcomeTitle:"outcome-title",outcomeText:"outcome-text"};
  scenarioButtons.forEach(button=>button.addEventListener("click",()=>{
    const selected=scenarios[button.dataset.scenario];if(!selected)return;
    scenarioButtons.forEach(other=>{const active=other===button;other.classList.toggle("active",active);other.setAttribute("aria-pressed",String(active));});
    Object.keys(fieldIds).forEach(key=>{const field=document.getElementById(fieldIds[key]);if(field)field.textContent=selected[key]});
    const deck=document.getElementById("process-cards");
    if(deck){
      deck.dataset.scenario=button.dataset.scenario;
      deck.classList.remove("is-entering");
      // Flush the removal so repeated or rapid selections always restart the stagger.
      void deck.offsetWidth;
      deck.classList.add("is-entering");
    }
  }));
})();
