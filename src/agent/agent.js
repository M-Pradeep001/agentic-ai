const planner = require('./planner');
const tools = require('./tools');


class Agent {
  constructor(config = {}) { 
    this.config = config;
    this.apiKey = process.env.OPENAI_API_KEY;
  }

  async act(context = {}) {
    try {
      const plan = planner.createPlan(context);
      const result = await tools.executePlan(plan, this.config);
      return result;
    } catch (error) {
      console.error('Agent error:', error.message);
      throw error;
    }
  }
}


module.exports = Agent;