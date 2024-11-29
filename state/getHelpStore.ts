import {create} from 'zustand';

interface GetHelpModalState {
  show: boolean;
  set: (isModalVisible: boolean) => void;
  toggle: () => void;
}

const useGetHelpModalStore = create<GetHelpModalState>()(set => ({
  show: false,
  set: (show: boolean) => set({show}),
  toggle: () => set(state => ({show: !state.show})),
}));

export default useGetHelpModalStore;
