import { createAndPopulateGroup } from '../../../../../helpers/api-integration/v3';

describe('POST /tasks/:taskId/assign for parties', () => {
  let leader; let party; let member;

  beforeEach(async () => {
    const { group, groupLeader, members } = await createAndPopulateGroup({
      groupDetails: { name: 'Test Party', type: 'party' },
      members: 1,
    });
    party = group;
    leader = groupLeader;
    member = members[0];
  });

  it('allows party members to assign todos to each other', async () => {
    const taskByMember = await member.post(`/tasks/group/${party._id}`, {
      text: 'task by member',
      type: 'todo',
    });
    await member.post(`/tasks/${taskByMember._id}/assign`, [leader._id]);

    const taskByLeader = await leader.post(`/tasks/group/${party._id}`, {
      text: 'task by leader',
      type: 'todo',
    });
    await leader.post(`/tasks/${taskByLeader._id}/assign`, [member._id]);

    const groupTasks = await leader.get(`/tasks/group/${party._id}`);
    const memberTask = groupTasks.find(t => t._id === taskByMember._id);
    const leaderTask = groupTasks.find(t => t._id === taskByLeader._id);

    expect(memberTask.group.assignedUsers).to.include(leader._id);
    expect(leaderTask.group.assignedUsers).to.include(member._id);
  });
});
